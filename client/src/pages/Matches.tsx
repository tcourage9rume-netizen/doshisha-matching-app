import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { Users, MapPin, Heart, User as UserIcon } from "lucide-react";
import { toast } from "sonner";

export default function Matches() {
  const { user } = useAuth();
  const { data: matches, refetch } = trpc.matching.findMatches.useQuery();
  const { data: myMatches } = trpc.matching.getMyMatches.useQuery();
  const sendRequest = trpc.matching.sendMatchRequest.useMutation();

  const handleSendRequest = async (targetUserId: number) => {
    try {
      const result = await sendRequest.mutateAsync({ targetUserId });
      if (result.success) {
        toast.success(result.isNearby ? "近隣マッチング!50ポイント獲得!" : "マッチングリクエストを送信しました");
        refetch();
      } else {
        toast.error(result.message || "送信に失敗しました");
      }
    } catch (error) {
      toast.error("エラーが発生しました");
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card>
          <CardHeader>
            <CardTitle>ログインが必要です</CardTitle>
          </CardHeader>
          <CardContent>
            <Button asChild><a href="/api/auth/login">ログイン</a></Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/"><a className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Doshisha Connect</a></Link>
            <div className="flex items-center gap-4">
              <Link href="/profile"><a className="text-gray-600 hover:text-gray-900">プロフィール</a></Link>
              <Link href="/matches"><a className="text-blue-600 font-semibold">マッチング</a></Link>
              <Link href="/events"><a className="text-gray-600 hover:text-gray-900">イベント</a></Link>
              <Link href="/coupons"><a className="text-gray-600 hover:text-gray-900">クーポン</a></Link>
              <Link href="/points"><a className="text-gray-600 hover:text-gray-900">ポイント</a></Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8 flex items-center gap-2">
          <Users className="h-8 w-8" />
          マッチング / Matching
        </h1>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {matches && matches.length > 0 ? (
            matches.map((match) => (
              <Card key={match.userId} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center flex-shrink-0">
                      {match.profile?.profileImageUrl ? (
                        <img src={match.profile.profileImageUrl} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                        <UserIcon className="w-6 h-6 text-gray-400" />
                      )}
                    </div>
                    <div className="flex-1">
                      <CardTitle>User #{match.userId}</CardTitle>
                    </div>
                    {match.isNearby && (
                      <Badge variant="default" className="bg-green-500">
                        <MapPin className="h-3 w-3 mr-1" />
                        近隣
                      </Badge>
                    )}
                  </div>
                  <CardDescription>
                    共通趣味: {match.score}個
                    {match.distance && ` | 距離: ${match.distance.toFixed(1)}km`}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button
                    onClick={() => handleSendRequest(match.userId)}
                    disabled={sendRequest.isPending}
                    className="w-full"
                  >
                    <Heart className="mr-2 h-4 w-4" />
                    マッチングリクエスト
                  </Button>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card className="col-span-full">
              <CardContent className="py-8 text-center">
                <p className="text-gray-500">マッチング候補が見つかりませんでした。プロフィールで趣味を設定してください。</p>
                <Button className="mt-4" asChild>
                  <Link href="/profile"><a>プロフィールを設定</a></Link>
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="mt-12">
          <h2 className="text-2xl font-bold mb-4">マイマッチング / My Matches</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {myMatches && myMatches.length > 0 ? (
              myMatches.map((match) => (
                <Card key={match.id}>
                  <CardHeader>
                    <CardTitle>Match #{match.id}</CardTitle>
                    <CardDescription>
                      Status: <Badge>{match.status}</Badge>
                      {match.isNearby && <Badge variant="outline" className="ml-2">近隣</Badge>}
                    </CardDescription>
                  </CardHeader>
                </Card>
              ))
            ) : (
              <Card className="col-span-full">
                <CardContent className="py-8 text-center">
                  <p className="text-gray-500">まだマッチングがありません</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
