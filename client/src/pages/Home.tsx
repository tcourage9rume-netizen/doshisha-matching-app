import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "wouter";
import { Users, Globe, Calendar, Gift, MapPin, Sparkles } from "lucide-react";

export default function Home() {
  const { user } = useAuth();

  if (user) {
    return <Dashboard />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Doshisha Connect
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            留学生と日本人学生をつなぐマッチングプラットフォーム
          </p>
          <p className="text-lg text-gray-500 mb-8">
            Connect international and Japanese students at Doshisha University
          </p>
          <Button size="lg" className="text-lg px-8 py-6" asChild>
            <a href="/api/auth/login">
              <Users className="mr-2 h-5 w-5" />
              ログイン / Sign In
            </a>
          </Button>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <Globe className="h-10 w-10 text-blue-600 mb-2" />
              <CardTitle>5ヶ国語対応</CardTitle>
              <CardDescription>Multilingual Support</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">
                自己紹介を英語、中国語、韓国語、スペイン語、フランス語に自動翻訳。言語の壁を越えて交流できます。
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <Users className="h-10 w-10 text-purple-600 mb-2" />
              <CardTitle>趣味でマッチング</CardTitle>
              <CardDescription>Hobby-Based Matching</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">
                共通の趣味を持つ人と出会えます。スポーツ、音楽、アート、食べ物など45種類以上の趣味から選択。
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <MapPin className="h-10 w-10 text-green-600 mb-2" />
              <CardTitle>地域ボーナス</CardTitle>
              <CardDescription>Regional Bonus</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">
                近くの地域でマッチングするとポイント獲得!10km以内なら50ポイントのボーナス。
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <Calendar className="h-10 w-10 text-orange-600 mb-2" />
              <CardTitle>イベント機能</CardTitle>
              <CardDescription>Campus Events</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">
                同志社大学内のイベント情報を共有。共通の趣味を持つ人と実際に会えるチャンス。
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <Sparkles className="h-10 w-10 text-yellow-600 mb-2" />
              <CardTitle>ポイントシステム</CardTitle>
              <CardDescription>Point System</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">
                マッチングやイベント参加でポイント獲得。貯まったポイントでお得なクーポンと交換!
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <Gift className="h-10 w-10 text-red-600 mb-2" />
              <CardTitle>クーポン特典</CardTitle>
              <CardDescription>Coupon Rewards</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">
                京都周辺の店舗で使えるクーポンをポイントで交換。カフェ、ラーメン店、ジムなど。
              </p>
            </CardContent>
          </Card>
        </div>

        {/* How it works */}
        <div className="bg-white rounded-lg shadow-md p-8 mb-16">
          <h2 className="text-3xl font-bold text-center mb-8">使い方 / How It Works</h2>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-blue-600">1</span>
              </div>
              <h3 className="font-semibold mb-2">プロフィール作成</h3>
              <p className="text-sm text-gray-600">Create your profile with hobbies and interests</p>
            </div>
            <div className="text-center">
              <div className="bg-purple-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-purple-600">2</span>
              </div>
              <h3 className="font-semibold mb-2">マッチング</h3>
              <p className="text-sm text-gray-600">Find matches based on common interests</p>
            </div>
            <div className="text-center">
              <div className="bg-green-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-green-600">3</span>
              </div>
              <h3 className="font-semibold mb-2">ポイント獲得</h3>
              <p className="text-sm text-gray-600">Earn points through matching and events</p>
            </div>
            <div className="text-center">
              <div className="bg-orange-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-orange-600">4</span>
              </div>
              <h3 className="font-semibold mb-2">クーポン交換</h3>
              <p className="text-sm text-gray-600">Redeem coupons at local stores</p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <Button size="lg" className="text-lg px-8 py-6" asChild>
            <a href="/api/auth/login">
              今すぐ始める / Get Started Now
            </a>
          </Button>
        </div>
      </div>
    </div>
  );
}

function Dashboard() {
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
                <a className="text-gray-600 hover:text-gray-900">プロフィール</a>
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
              <Button variant="outline" size="sm" asChild>
                <a href="/api/auth/logout">ログアウト</a>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>プロフィール設定</CardTitle>
              <CardDescription>Profile Setup</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-4">
                まずはプロフィールを作成して、あなたの趣味や興味を登録しましょう。
              </p>
              <Button className="w-full" asChild>
                <Link href="/profile">
                  <a>プロフィールを作成</a>
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>マッチングを探す</CardTitle>
              <CardDescription>Find Matches</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-4">
                共通の趣味を持つ人を見つけて、マッチングリクエストを送りましょう。
              </p>
              <Button className="w-full" asChild>
                <Link href="/matches">
                  <a>マッチングを探す</a>
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>イベントに参加</CardTitle>
              <CardDescription>Join Events</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-4">
                同志社大学内のイベントに参加して、実際に交流しましょう。
              </p>
              <Button className="w-full" asChild>
                <Link href="/events">
                  <a>イベントを見る</a>
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
