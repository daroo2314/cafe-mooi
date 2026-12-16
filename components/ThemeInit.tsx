/** 첫 화면이 그려지기 전에 저장된 테마를 적용해 깜빡임을 막는다(저장된 값이 'dark'일 때만 다크, 그 외에는 라이트). */
export function ThemeInit() {
  const code = `try{var t=localStorage.getItem('mooi-theme');document.documentElement.dataset.theme=t==='dark'?'dark':'light'}catch(e){document.documentElement.dataset.theme='light'}`;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
