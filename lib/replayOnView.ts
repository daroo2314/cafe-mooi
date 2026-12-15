/**
 * 스크롤 진입 모션을 "들어올 때마다 처음부터" 재생하기 위한 공용 관찰자.
 * - onEnter: threshold 이상 보일 때 한 번. 다시 부르려면 그 전에 완전히 화면 밖으로 나가야 한다(이력 구간 = 경계 떨림 방지).
 * - onExit: 완전히 화면 밖일 때(처음부터 화면 밖인 경우 포함). 여러 번 불려도 안전하게 초기화만 하면 된다.
 * exitMargin 은 그림이 요소 상자 밖으로 삐져나오는 만큼의 여유(px).
 */
export function replayOnView(
  el: Element,
  {
    threshold = 0,
    enterMargin,
    exitMargin = "40px 0px",
    exitTarget = el,
    onEnter,
    onExit,
  }: {
    threshold?: number;
    enterMargin?: string;
    exitMargin?: string;
    /** 화면 밖 판정을 더 큰 묶음으로 할 때 */
    exitTarget?: Element;
    onEnter: () => void;
    onExit: () => void;
  },
) {
  let entered = false;
  const enter = new IntersectionObserver(
    (entries) => {
      const e = entries[entries.length - 1];
      if (entered || !e.isIntersecting || e.intersectionRatio < threshold - 0.001) return;
      entered = true;
      onEnter();
    },
    { threshold, rootMargin: enterMargin },
  );
  const exit = new IntersectionObserver(
    (entries) => {
      if (entries[entries.length - 1].isIntersecting) return;
      entered = false;
      onExit();
    },
    { rootMargin: exitMargin },
  );
  enter.observe(el);
  exit.observe(exitTarget);
  return () => {
    enter.disconnect();
    exit.disconnect();
  };
}
