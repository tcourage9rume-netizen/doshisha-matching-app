import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { Gift, QrCode, Store } from "lucide-react";
import { toast } from "sonner";

export default function Coupons() {
  const { user } = useAuth();
  const { data: coupons } = trpc.coupon.list.useQuery({});
  const { data: myCoupons, refetch } = trpc.coupon.getMyCoupons.useQuery();
  const { data: myPoints } = trpc.points.getMyPoints.useQuery();
  const redeemCoupon = trpc.coupon.redeem.useMutation();

  const handleRedeem = async (couponId: number, pointCost: number) => {
    if (!myPoints || myPoints.availablePoints < pointCost) {
      toast.error("ポイントが不足しています");
      return;
    }

    try {
      const result = await redeemCoupon.mutateAsync({ couponId });
      if (result.success) {
        toast.success("クーポンを獲得しました!");
        refetch();
      } else {
        toast.error(result.message || "交換に失敗しました");
      }
    } catch (error) {
      toast.error("エラーが発生しました");
    }
  };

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
              <Link href="/coupons"><a className="text-blue-600 font-semibold">クーポン</a></Link>
              <Link href="/points"><a className="text-gray-600 hover:text-gray-900">ポイント</a></Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Gift className="h-8 w-8" />
            クーポン / Coupons
          </h1>
          <div className="text-right">
            <p className="text-sm text-gray-500">利用可能ポイント</p>
            <p className="text-2xl font-bold text-blue-600">{myPoints?.availablePoints || 0} pt</p>
          </div>
        </div>

        <h2 className="text-2xl font-bold mb-4">利用可能なクーポン / Available Coupons</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {coupons && coupons.length > 0 ? (
            coupons.map((coupon) => (
              <Card key={coupon.id}>
                <CardHeader>
                  <div className="flex items-center gap-2 mb-2">
                    <Store className="h-5 w-5 text-gray-500" />
                    <span className="text-sm text-gray-500">店舗 #{coupon.storeId}</span>
                  </div>
                  <CardTitle>{coupon.title}</CardTitle>
                  <CardDescription>{coupon.titleEn}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">{coupon.description}</p>
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary">{coupon.pointCost} pt</Badge>
                    <Button
                      size="sm"
                      onClick={() => handleRedeem(coupon.id, coupon.pointCost)}
                      disabled={!myPoints || myPoints.availablePoints < coupon.pointCost || redeemCoupon.isPending}
                    >
                      交換
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card className="col-span-full">
              <CardContent className="py-8 text-center">
                <p className="text-gray-500">現在利用可能なクーポンはありません</p>
              </CardContent>
            </Card>
          )}
        </div>

        <h2 className="text-2xl font-bold mb-4">マイクーポン / My Coupons</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {myCoupons && myCoupons.length > 0 ? (
            myCoupons.map((item) => (
              <Card key={item.userCoupon.id} className={item.userCoupon.status === "used" ? "opacity-50" : ""}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{item.coupon.title}</CardTitle>
                    <Badge variant={item.userCoupon.status === "active" ? "default" : "secondary"}>
                      {item.userCoupon.status}
                    </Badge>
                  </div>
                  <CardDescription>{item.store.name}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <QrCode className="h-4 w-4" />
                    <span className="font-mono">{item.userCoupon.qrCode}</span>
                  </div>
                  <p className="text-xs text-gray-400 mt-2">
                    有効期限: {new Date(item.userCoupon.expiresAt).toLocaleDateString()}
                  </p>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card className="col-span-full">
              <CardContent className="py-8 text-center">
                <p className="text-gray-500">まだクーポンを獲得していません</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
