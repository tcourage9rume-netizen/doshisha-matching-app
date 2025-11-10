import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { trpc } from "@/lib/trpc";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Loader2, Languages, MapPin, Sparkles, Upload, User } from "lucide-react";
import { Link } from "wouter";

export default function Profile() {
  const { user } = useAuth();
  const [isTranslating, setIsTranslating] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  
  const { data: profile, refetch: refetchProfile } = trpc.profile.get.useQuery();
  const { data: allHobbies } = trpc.hobby.list.useQuery();
  const { data: userHobbies, refetch: refetchHobbies } = trpc.hobby.getUserHobbies.useQuery({});
  
  const upsertProfile = trpc.profile.upsert.useMutation();
  const setHobbies = trpc.hobby.setUserHobbies.useMutation();
  const translateBio = trpc.translation.translateBio.useMutation();
  const updateTranslations = trpc.translation.updateProfileTranslations.useMutation();
  const uploadAvatar = trpc.profile.uploadAvatar.useMutation();

  const [formData, setFormData] = useState({
    userType: "japanese" as "japanese" | "international",
    nationality: "",
    bio: "",
    prefecture: "",
    city: "",
    latitude: "",
    longitude: "",
    languagesSpoken: [] as string[],
    languagesLearning: [] as string[],
  });

  const [selectedHobbies, setSelectedHobbies] = useState<number[]>([]);
  const [translations, setTranslations] = useState<Record<string, string>>({});

  useEffect(() => {
    if (profile) {
      if (profile.profileImageUrl) {
        setAvatarPreview(profile.profileImageUrl);
      }
      setFormData({
        userType: profile.userType,
        nationality: profile.nationality || "",
        bio: profile.bio || "",
        prefecture: profile.prefecture || "",
        city: profile.city || "",
        latitude: profile.latitude || "",
        longitude: profile.longitude || "",
        languagesSpoken: (profile.languagesSpoken as string[]) || [],
        languagesLearning: (profile.languagesLearning as string[]) || [],
      });
      
      if (profile.bioEn) {
        setTranslations({
          en: profile.bioEn,
          zh: profile.bioZh || "",
          ko: profile.bioKo || "",
          es: profile.bioEs || "",
          fr: profile.bioFr || "",
        });
      }
    }
  }, [profile]);

  useEffect(() => {
    if (userHobbies) {
      setSelectedHobbies(userHobbies.map(h => h.id));
    }
  }, [userHobbies]);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error("画像ファイルを選択してください");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("ファイルサイズは5MB以下にしてください");
      return;
    }

    setIsUploading(true);
    try {
      // Convert to base64
      const reader = new FileReader();
      reader.onload = async (event) => {
        const imageData = event.target?.result as string;
        setAvatarPreview(imageData);

        // Upload to server
        const result = await uploadAvatar.mutateAsync({
          imageData,
          fileName: file.name,
        });

        if (result.success) {
          toast.success("プロフィール写真をアップロードしました!");
          refetchProfile();
        }
      };
      reader.readAsDataURL(file);
    } catch (error) {
      toast.error("アップロードに失敗しました");
    } finally {
      setIsUploading(false);
    }
  };

  const handleTranslate = async () => {
    if (!formData.bio.trim()) {
      toast.error("自己紹介を入力してください");
      return;
    }

    setIsTranslating(true);
    try {
      const result = await translateBio.mutateAsync({
        text: formData.bio,
        sourceLang: "ja",
      });
      setTranslations(result);
      toast.success("翻訳が完了しました!");
    } catch (error) {
      toast.error("翻訳に失敗しました");
    } finally {
      setIsTranslating(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      // Save profile
      await upsertProfile.mutateAsync(formData);
      
      // Save hobbies
      await setHobbies.mutateAsync({ hobbyIds: selectedHobbies });
      
      // Save translations if available
      if (Object.keys(translations).length > 0) {
        await updateTranslations.mutateAsync({
          bioEn: translations.en,
          bioZh: translations.zh,
          bioKo: translations.ko,
          bioEs: translations.es,
          bioFr: translations.fr,
        });
      }

      toast.success("プロフィールを保存しました!");
      refetchProfile();
      refetchHobbies();
    } catch (error) {
      toast.error("保存に失敗しました");
    }
  };

  const toggleHobby = (hobbyId: number) => {
    setSelectedHobbies(prev =>
      prev.includes(hobbyId)
        ? prev.filter(id => id !== hobbyId)
        : [...prev, hobbyId]
    );
  };

  const hobbiesByCategory = allHobbies?.reduce((acc, hobby) => {
    const category = hobby.category || "other";
    if (!acc[category]) acc[category] = [];
    acc[category].push(hobby);
    return acc;
  }, {} as Record<string, typeof allHobbies>);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card>
          <CardHeader>
            <CardTitle>ログインが必要です</CardTitle>
            <CardDescription>Please log in to access this page</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <a href="/api/auth/login">ログイン</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/">
              <a className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Doshisha Connect
              </a>
            </Link>
            <div className="flex items-center gap-4">
              <Link href="/profile">
                <a className="text-blue-600 font-semibold">プロフィール</a>
              </Link>
              <Link href="/matches">
                <a className="text-gray-600 hover:text-gray-900">マッチング</a>
              </Link>
              <Link href="/events">
                <a className="text-gray-600 hover:text-gray-900">イベント</a>
              </Link>
              <Link href="/coupons">
                <a className="text-gray-600 hover:text-gray-900">クーポン</a>
              </Link>
              <Link href="/points">
                <a className="text-gray-600 hover:text-gray-900">ポイント</a>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">プロフィール設定 / Profile Setup</h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <Card>
            <CardHeader>
              <CardTitle>基本情報 / Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Profile Photo */}
              <div className="flex flex-col items-center gap-4 pb-6 border-b">
                <div className="relative">
                  <div className="w-32 h-32 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center">
                    {avatarPreview ? (
                      <img src={avatarPreview} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-16 h-16 text-gray-400" />
                    )}
                  </div>
                  {isUploading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 rounded-full">
                      <Loader2 className="w-8 h-8 text-white animate-spin" />
                    </div>
                  )}
                </div>
                <div>
                  <Label htmlFor="avatar-upload" className="cursor-pointer">
                    <div className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
                      <Upload className="w-4 h-4" />
                      <span>プロフィール写真をアップロード / Upload Photo</span>
                    </div>
                  </Label>
                  <input
                    id="avatar-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                    disabled={isUploading}
                  />
                  <p className="text-xs text-gray-500 text-center mt-2">最大5MBまで / Max 5MB</p>
                </div>
              </div>

              <div>
                <Label htmlFor="userType">ユーザータイプ / User Type</Label>
                <Select
                  value={formData.userType}
                  onValueChange={(value: "japanese" | "international") =>
                    setFormData({ ...formData, userType: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="japanese">日本人学生 / Japanese Student</SelectItem>
                    <SelectItem value="international">留学生 / International Student</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="nationality">国籍 / Nationality (Optional)</Label>
                <Input
                  id="nationality"
                  value={formData.nationality}
                  onChange={(e) => setFormData({ ...formData, nationality: e.target.value })}
                  placeholder="例: 日本, USA, 韓国, 中国"
                />
              </div>
            </CardContent>
          </Card>

          {/* Bio and Translation */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Languages className="h-5 w-5" />
                自己紹介 / Self Introduction
              </CardTitle>
              <CardDescription>
                自己紹介を入力して「翻訳」ボタンを押すと、5ヶ国語に自動翻訳されます
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="bio">自己紹介 (日本語) / Bio (Japanese)</Label>
                <Textarea
                  id="bio"
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  placeholder="趣味や興味、学んでいることなどを自由に書いてください"
                  rows={4}
                />
              </div>

              <Button
                type="button"
                onClick={handleTranslate}
                disabled={isTranslating || !formData.bio.trim()}
                variant="outline"
                className="w-full"
              >
                {isTranslating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    翻訳中...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    5ヶ国語に翻訳 / Translate to 5 Languages
                  </>
                )}
              </Button>

              {Object.keys(translations).length > 0 && (
                <div className="space-y-3 pt-4 border-t">
                  <h4 className="font-semibold text-sm">翻訳結果 / Translations:</h4>
                  <div className="grid gap-3">
                    <div>
                      <Label className="text-xs text-gray-500">English</Label>
                      <p className="text-sm bg-gray-50 p-2 rounded">{translations.en}</p>
                    </div>
                    <div>
                      <Label className="text-xs text-gray-500">中文</Label>
                      <p className="text-sm bg-gray-50 p-2 rounded">{translations.zh}</p>
                    </div>
                    <div>
                      <Label className="text-xs text-gray-500">한국어</Label>
                      <p className="text-sm bg-gray-50 p-2 rounded">{translations.ko}</p>
                    </div>
                    <div>
                      <Label className="text-xs text-gray-500">Español</Label>
                      <p className="text-sm bg-gray-50 p-2 rounded">{translations.es}</p>
                    </div>
                    <div>
                      <Label className="text-xs text-gray-500">Français</Label>
                      <p className="text-sm bg-gray-50 p-2 rounded">{translations.fr}</p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Location */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                位置情報 / Location (Optional)
              </CardTitle>
              <CardDescription>
                近くの地域でマッチングするとボーナスポイント獲得!
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="prefecture">都道府県 / Prefecture</Label>
                  <Input
                    id="prefecture"
                    value={formData.prefecture}
                    onChange={(e) => setFormData({ ...formData, prefecture: e.target.value })}
                    placeholder="例: 京都府"
                  />
                </div>
                <div>
                  <Label htmlFor="city">市区町村 / City</Label>
                  <Input
                    id="city"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="例: 京都市"
                  />
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="latitude">緯度 / Latitude</Label>
                  <Input
                    id="latitude"
                    value={formData.latitude}
                    onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                    placeholder="例: 35.0304"
                  />
                </div>
                <div>
                  <Label htmlFor="longitude">経度 / Longitude</Label>
                  <Input
                    id="longitude"
                    value={formData.longitude}
                    onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                    placeholder="例: 135.7625"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Hobbies */}
          <Card>
            <CardHeader>
              <CardTitle>趣味・興味 / Hobbies & Interests</CardTitle>
              <CardDescription>
                共通の趣味を持つ人とマッチングできます (複数選択可)
              </CardDescription>
            </CardHeader>
            <CardContent>
              {hobbiesByCategory && Object.entries(hobbiesByCategory).map(([category, hobbies]) => (
                <div key={category} className="mb-6">
                  <h4 className="font-semibold mb-3 capitalize">{category}</h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {hobbies.map((hobby) => (
                      <div key={hobby.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={`hobby-${hobby.id}`}
                          checked={selectedHobbies.includes(hobby.id)}
                          onCheckedChange={() => toggleHobby(hobby.id)}
                        />
                        <Label
                          htmlFor={`hobby-${hobby.id}`}
                          className="text-sm cursor-pointer"
                        >
                          {hobby.nameJa} / {hobby.nameEn}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Submit */}
          <div className="flex justify-end gap-4">
            <Button type="button" variant="outline" asChild>
              <Link href="/">
                <a>キャンセル</a>
              </Link>
            </Button>
            <Button type="submit" disabled={upsertProfile.isPending}>
              {upsertProfile.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  保存中...
                </>
              ) : (
                "保存 / Save"
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
