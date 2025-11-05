export interface VideoStat {
  '순번': number;
  '출처': string;
  '채널명': string;
  '동영상 제목': string;
  '날짜': string;
  '구독자 수': number;
  '조회수': number;
  '좋아요 수': number;
  '댓글 수': number;
  '구독자 대비 조회수': number | string;
  '조회수 대비 좋아요': number | string;
  '평균 시청 시간 (초)': string;
  '시청시간 총합 (분)': string;
  '노출 수': string;
  '클릭률': string;
  '트래픽 소스': string;
  '단축 링크': string;
}

export type SortConfig = {
  key: keyof VideoStat;
  direction: 'ascending' | 'descending';
} | null;
