// '/' 는 /main 과 같은 화면(200). 대표 주소(canonical)는 /main — 예전 도메인 주소를 그대로 살린다.
import { Home, homeMetadata } from '../components/Home';

export const metadata = homeMetadata;
export default function Page() { return <Home />; }
