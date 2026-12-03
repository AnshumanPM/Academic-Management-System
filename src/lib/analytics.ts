type ResultBoard = "sctevt" | "bput";

type ResultCheckType = "results" | "marksheet" | "provisional_marksheet";

type ResultCheckStatus = "success" | "error";

interface TrackResultCheckParams {
  board: ResultBoard;
  checkType: ResultCheckType;
  semester: string;
  examSession: string;
  status: ResultCheckStatus;
}

declare global {
  interface Window {
    gtag?: (
      command: "event",
      eventName: string,
      eventParams?: Record<string, string>,
    ) => void;
  }
}

const BOARD_EVENT_MAP: Record<ResultBoard, string> = {
  sctevt: "sctevt_result_check",
  bput: "bput_result_check",
};

export function trackResultCheck({
  board,
  checkType,
  semester,
  examSession,
  status,
}: TrackResultCheckParams): void {
  if (typeof window === "undefined" || typeof window.gtag !== "function") {
    return;
  }

  window.gtag("event", BOARD_EVENT_MAP[board], {
    check_type: checkType,
    semester,
    exam_session: examSession,
    status,
  });
}
