import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { Sparkles, TrendingUp, TrendingDown } from "lucide-react";

export default function Points() {
  const { user } = useAuth();
  const { data: myPoints } = trpc.points.getMyPoints.useQuery();
  const { data: history } = trpc.points.getHistory.useQuery({ limit: 50 });

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card>
          <CardHeader><CardTitle>ログインが必要です</CardTitle></CardHeader>
          <CardContent><Button asChild><a href="/api/auth/login">ログイン</a></Button></CardContent>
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
              <Link href="/matches"><a className="text-gray-600 hover:text-gray-900">マッチング</a></Link>
              <Link href="/events"><a className="text-gray-600 hover:text-gray-900">イベント</a></Link>
              <Link href="/coupons"><a className="text-gray-600 hover:text-gray-900">クーポン</a></Link>
              <Link href="/points"><a className="text-blue-600 font-semibold">ポイント</a></Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8 flex items-center gap-2">
          <Sparkles className="h-8 w-8 text-yellow-500" />
          ポイント / Points
        </h1>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>利用可能ポイント</CardTitle>
              <CardDescription>Available Points</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold text-blue-600">{myPoints?.availablePoints || 0} pt</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>累計獲得ポイント</CardTitle>
              <CardDescription>Total Points Earned</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold text-green-600">{myPoints?.totalPoints || 0} pt</p>
            </CardContent>
          </Card>
        </div>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>ポイントの貯め方 / How to Earn Points</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="p-4 bg-green-50 rounded-lg">
                <p className="font-semibold text-green-700">近隣マッチング</p>
                <p className="text-2xl font-bold text-green-600">+50 pt</p>
                <p className="text-sm text-gray-600">10km以内でマッチング</p>
              </div>
              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="font-semibold text-blue-700">マッチング成立</p>
                <p className="text-2xl font-bold text-blue-600">+30 pt</p>
                <p className="text-sm text-gray-600">相手が承認</p>
              </div>
              <div className="p-4 bg-purple-50 rounded-lg">
                <p className="font-semibold text-purple-700">イベント参加</p>
                <p className="text-2xl font-bold text-purple-600">+20 pt</p>
                <p className="text-sm text-gray-600">イベントに参加確定</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>ポイント履歴 / Point History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {history && history.length > 0 ? (
                history.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      {item.points > 0 ? (
                        <TrendingUp className="h-5 w-5 text-green-500" />
                      ) : (
                        <TrendingDown className="h-5 w-5 text-red-500" />
                      )}
                      <div>
                        <p className="font-medium">{item.description}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(item.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <Badge variant={item.points > 0 ? "default" : "secondary"}>
                      {item.points > 0 ? "+" : ""}{item.points} pt
                    </Badge>
                  </div>
                ))
              ) : (
                <p className="text-center text-gray-500 py-8">まだポイント履歴がありません</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
