import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// next-intl 로케일 기반 URL 라우팅을 사용하지 않음
// 서버 컴포넌트에서 직접 메시지를 로드하는 방식 사용
export function middleware(_request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: [],
};
