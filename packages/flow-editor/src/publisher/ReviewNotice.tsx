import type { ReviewStatus } from "@nego-ango/web-core";
import { Notice } from "@nego-ango/web-core";

interface ReviewNoticeProps {
  review: { status: ReviewStatus; rejectionReason: string | null };
  /** O que dizer quando está aprovado. */
  approved: string;
}

/** Em que ponto está a análise do administrador. */
export function ReviewNotice({ review, approved }: ReviewNoticeProps) {
  if (review.status === "APPROVED") return <Notice tone="good">{approved}</Notice>;
  if (review.status === "REJECTED") return <Notice>Recusado: {review.rejectionReason}</Notice>;
  return <Notice tone="warn">Em análise pela administração.</Notice>;
}
