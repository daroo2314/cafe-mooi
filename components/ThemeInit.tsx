/** 첫 화면이 그려지기 전에 저장된 테마를 적용해 깜빡임을 막는다(없으면 시스템 설정을 따른다). */
export function ThemeInit() {
  const code = `try{var t=localStorage.getItem('mooi-theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}`;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
