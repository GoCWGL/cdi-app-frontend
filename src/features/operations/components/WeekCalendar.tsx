"use client";

import { useState, type CSSProperties } from "react";
import { SplitLayout } from "@/components/layout/SplitLayout";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CardHeader } from "@/components/ui/CardHeader";
import { Dot } from "@/components/ui/Dot";
import { Icon } from "@/components/ui/Icon";
import { toneClass, type Tone } from "@/components/ui/tone";
import { cx } from "@/utils/cx";
import type { CalendarData, CalendarEvent, EventKind } from "../types";
import styles from "./WeekCalendar.module.scss";

const FIRST_HOUR = 8;
const LAST_HOUR = 18;
/** Sample "current time" for the now-line on today. */
const NOW_HOUR = 10.75;

const kindTone: Record<EventKind, Tone> = {
  Session: "primary",
  "Discovery call": "violet",
  Workshop: "teal",
  Internal: "neutral",
};

const DAY_MS = 86_400_000;
const fmt = (d: Date, opts: Intl.DateTimeFormatOptions) => d.toLocaleDateString("en-US", { timeZone: "UTC", ...opts });

function timeLabel(hours: number) {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  const h12 = ((h + 11) % 12) + 1;
  return `${h12}:${String(m).padStart(2, "0")}${h < 12 ? "am" : "pm"}`;
}

const hours = Array.from({ length: LAST_HOUR - FIRST_HOUR }, (_, i) => FIRST_HOUR + i);

/** Week grid with paging; events exist only for the sample week. */
export function WeekCalendar({ weekStart, todayIndex, events, bookingLinks }: CalendarData) {
  const [offset, setOffset] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const monday = new Date(Date.parse(`${weekStart}T00:00:00Z`) + offset * 7 * DAY_MS);
  const days = Array.from({ length: 7 }, (_, i) => new Date(monday.getTime() + i * DAY_MS));
  const weekEvents = offset === 0 ? events : [];
  const range = `${fmt(days[0], { month: "short", day: "numeric" })} – ${fmt(days[6], { month: "short", day: "numeric", year: "numeric" })}`;
  const today = events.filter((e) => e.day === todayIndex).sort((a, b) => a.start - b.start);
  const selected = events.find((e) => e.id === selectedId);

  const position = (e: CalendarEvent): CSSProperties => ({
    top: `calc(${e.start - FIRST_HOUR} * var(--hour))`,
    height: `calc(${e.end - e.start} * var(--hour) - 4px)`,
  });

  return (
    <SplitLayout
      aside={
        <>
          <Card className="u-slide u-delay-3">
            <CardHeader title={selected ? selected.title : "Today"} subtitle={selected ? undefined : fmt(new Date(Date.parse(`${weekStart}T00:00:00Z`) + todayIndex * DAY_MS), { weekday: "long", month: "long", day: "numeric" })} />
            {selected ? (
              <>
              <dl className={styles.details}>
                <dt>With</dt>
                <dd>{selected.who}</dd>
                <dt>When</dt>
                <dd>
                  {fmt(new Date(Date.parse(`${weekStart}T00:00:00Z`) + selected.day * DAY_MS), { weekday: "short", month: "short", day: "numeric" })} · {timeLabel(selected.start)} – {timeLabel(selected.end)}
                </dd>
                <dt>Where</dt>
                <dd>{selected.location}</dd>
                <dt>Type</dt>
                <dd>
                  <span className={styles.kind}>
                    <Dot tone={kindTone[selected.kind]} /> {selected.kind}
                  </span>
                </dd>
              </dl>
                <div className={styles.detailActions}>
                  <Button size="sm" variant="primary" icon="video">
                    Join
                  </Button>
                  <Button size="sm" onClick={() => setSelectedId(null)}>
                    Back to today
                  </Button>
                </div>
              </>
            ) : (
              <ol className={styles.agenda}>
                {today.map((e) => (
                  <li key={e.id}>
                    <button type="button" className={cx(styles.agendaItem, toneClass(kindTone[e.kind]))} onClick={() => setSelectedId(e.id)}>
                      <span className={styles.agendaTime}>{timeLabel(e.start)}</span>
                      <span className={styles.agendaText}>
                        <span className={styles.agendaTitle}>{e.title}</span>
                        <span className={styles.agendaWho}>{e.who}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </Card>
          <Card className="u-slide u-delay-4">
            <CardHeader title="Booking links" subtitle="Bookings this month" />
            <ul className={styles.links}>
              {bookingLinks.map((link) => (
                <li key={link.name} className={styles.link}>
                  <Dot tone={link.tone} size="md" />
                  <span className={styles.linkText}>
                    <span className={styles.linkName}>{link.name}</span>
                    <span className={styles.linkSub}>{link.duration}</span>
                  </span>
                  <span className={styles.linkCount}>{link.booked}</span>
                  <button type="button" className={styles.copy} aria-label={`Copy ${link.name} booking link`} title="Copy link">
                    <Icon name="copy" size={15} />
                  </button>
                </li>
              ))}
            </ul>
          </Card>
        </>
      }
    >
      <Card padding="none" className={`${styles.calendar} u-rise u-delay-2`}>
        <div className={styles.head}>
          <div className={styles.nav}>
            <Button size="sm" onClick={() => setOffset(0)} disabled={offset === 0}>
              Today
            </Button>
            <button type="button" className={styles.navButton} onClick={() => setOffset(offset - 1)} aria-label="Previous week">
              <Icon name="chevronLeft" size={16} strokeWidth={2.2} />
            </button>
            <button type="button" className={styles.navButton} onClick={() => setOffset(offset + 1)} aria-label="Next week">
              <Icon name="chevronRight" size={16} strokeWidth={2.2} />
            </button>
            <h2 className={styles.range} aria-live="polite">
              {range}
            </h2>
          </div>
          <ul className={styles.legend}>
            {(Object.keys(kindTone) as EventKind[]).map((k) => (
              <li key={k}>
                <Dot tone={kindTone[k]} /> {k}
              </li>
            ))}
          </ul>
        </div>

        <div className={styles.scroll}>
          <div className={styles.grid}>
            <div className={styles.corner} />
            {days.map((d, i) => {
              const isToday = offset === 0 && i === todayIndex;
              return (
                <div key={i} className={cx(styles.dayHead, isToday && styles.dayHeadToday)}>
                  <span className={styles.dayName}>{fmt(d, { weekday: "short" })}</span>
                  <span className={styles.dayNum}>{fmt(d, { day: "numeric" })}</span>
                </div>
              );
            })}

            <div className={styles.times}>
              {hours.map((h) => (
                <span key={h} className={styles.time}>
                  {timeLabel(h).replace(":00", "")}
                </span>
              ))}
            </div>
            {days.map((_, i) => {
              const isToday = offset === 0 && i === todayIndex;
              return (
                <div key={i} className={cx(styles.day, i >= 5 && styles.weekend, isToday && styles.today)}>
                  {weekEvents
                    .filter((e) => e.day === i)
                    .map((e) => (
                      <button
                        key={e.id}
                        type="button"
                        onClick={() => setSelectedId(e.id)}
                        className={cx(styles.event, toneClass(kindTone[e.kind]), selectedId === e.id && styles.eventOn)}
                        style={position(e)}
                      >
                        <span className={styles.eventTitle}>{e.title}</span>
                        <span className={styles.eventMeta}>
                          {timeLabel(e.start)} · {e.who}
                        </span>
                      </button>
                    ))}
                  {isToday && <span aria-hidden="true" className={styles.now} style={{ top: `calc(${NOW_HOUR - FIRST_HOUR} * var(--hour))` }} />}
                </div>
              );
            })}
          </div>
        </div>
      </Card>
    </SplitLayout>
  );
}
