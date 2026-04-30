import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4 text-center">
      <h2 className="text-4xl font-bold mb-2">404</h2>
      <p className="text-muted-foreground mb-6">페이지를 찾을 수 없습니다.</p>
      <Button asChild>
        <Link href="/">메뉴로 돌아가기</Link>
      </Button>
    </div>
  );
}
