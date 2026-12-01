import type { Delivery } from "../types";

// A manual retry raises maxAttempts, so cap the row at a size that still reads at a glance.
const MAX_DOTS = 8;

type Dot = "failed" | "succeeded" | "sending" | "unused";

/**
 * One dot per attempt in the delivery's budget. attemptCount only grows when an attempt
 * finishes, so a delivered row's last attempt is the success and every earlier one failed.
 */
function dotsFor(delivery: Delivery): Dot[] {
  const finished = delivery.attemptCount;
  const dots: Dot[] = [];
  for (let index = 0; index < finished; index += 1) {
    dots.push(delivery.status === "DELIVERED" && index === finished - 1 ? "succeeded" : "failed");
  }
  if (delivery.status === "PROCESSING") dots.push("sending");
  while (dots.length < delivery.maxAttempts) dots.push("unused");
  return dots.slice(-MAX_DOTS);
}

export function AttemptDots({ delivery }: { delivery: Delivery }) {
  return (
    <span className="attempt-dots">
      <span aria-hidden="true">
        {dotsFor(delivery).map((dot, index) => (
          <i className={`attempt-dot ${dot}`} key={index} />
        ))}
      </span>
      <span className="mono">
        {delivery.attemptCount}/{delivery.maxAttempts}
        <span className="sr-only"> attempts used</span>
      </span>
    </span>
  );
}
