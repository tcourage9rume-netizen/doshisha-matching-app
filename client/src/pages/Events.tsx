import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { Calendar, MapPin, Users } from "lucide-react";
import { toast } from "sonner";

export default function Events() {
  const { user } = useAuth();
  const { data: events } = trpc.event.list.useQuery({});
  const { data: myEvents, refetch } = trpc.event.getMyEvents.useQuery();
  const joinEvent = trpc.event.join.useMutation();

  const handleJoin = async (eventId: number) => {
    try {
      await joinEvent.mutateAsync({ eventId, status: "confirmed" });
      toast.success("イベントに参加しました!20ポイント獲得!");
      refetch();
    } catch (error) {
      toast.error("参加に失敗しました");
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
              <Link href="/events"><a className="text-blue-600 font-semibold">イベント</a></Link>
              <Link href="/coupons"><a className="text-gray-600 hover:text-gray-900">クーポン</a></Link>
              <Link href="/points"><a className="text-gray-600 hover:text-gray-900">ポイント</a></Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8 flex items-center gap-2">
          <Calendar className="h-8 w-8" />
          イベント / Events
        </h1>

        <h2 className="text-2xl font-bold mb-4">開催予定のイベント / Upcoming Events</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {events && events.length > 0 ? (
            events.map((event) => (
              <Card key={event.id}>
                <CardHeader>
                  <CardTitle>{event.title}</CardTitle>
                  <CardDescription>
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-4 w-4" />
                      {new Date(event.eventDate).toLocaleDateString()}
                    </div>
                    {event.location && (
                      <div className="flex items-center gap-2 text-sm mt-1">
                        <MapPin className="h-4 w-4" />
                        {event.location}
                      </div>
                    )}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">{event.description}</p>
                  <Button
                    onClick={() => handleJoin(event.id)}
                    disabled={joinEvent.isPending}
                    className="w-full"
                  >
                    <Users className="mr-2 h-4 w-4" />
                    参加する (+20pt)
                  </Button>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card className="col-span-full">
              <CardContent className="py-8 text-center">
                <p className="text-gray-500">現在開催予定のイベントはありません</p>
              </CardContent>
            </Card>
          )}
        </div>

        <h2 className="text-2xl font-bold mb-4">参加予定のイベント / My Events</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {myEvents && myEvents.length > 0 ? (
            myEvents.map((item) => (
              <Card key={item.event.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{item.event.title}</CardTitle>
                    <Badge variant={item.participation.status === "confirmed" ? "default" : "secondary"}>
                      {item.participation.status}
                    </Badge>
                  </div>
                  <CardDescription>
                    {new Date(item.event.eventDate).toLocaleDateString()}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {item.event.location && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <MapPin className="h-4 w-4" />
                      {item.event.location}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          ) : (
            <Card className="col-span-full">
              <CardContent className="py-8 text-center">
                <p className="text-gray-500">まだイベントに参加していません</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
