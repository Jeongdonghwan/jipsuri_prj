import Link from 'next/link';
import { Actions, PhotoTop } from '../components/Common';
import { pickPhoto } from '../lib/photos';

// 404 화면에는 사이트 공통 robots(index) 대신 noindex 만 싣는다
export const metadata = { title: '페이지를 찾을 수 없습니다', robots: { index: false } };

export default function NotFound() {
  return (
    <main>
      <PhotoTop photo={pickPhoto('404')} className="page-hero">
        <h1 className="page-title">페이지를 찾을 수 없습니다</h1>
        <h2 className="page-sub">주소가 바뀌었거나 없는 페이지입니다</h2>
        <p className="page-lead"><Link prefetch={false} href="/map">지역 찾기</Link>나 <Link prefetch={false} href="/grid">작업별 보기</Link>에서 찾아보실 수 있습니다.</p>
        <Actions />
      </PhotoTop>
    </main>
  );
}
