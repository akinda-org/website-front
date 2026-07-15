/**
 * SubscriptionPlansTable — presentational pricing comparison table.
 *
 * Faithful reproduction of the Figma design (Untitled UI pricing matrix): a
 * left label column + one column per plan, grouped feature sections with purple
 * section titles, #fafafa zebra striping, 40px rows, a sticky plan header
 * (name → price → CTA) and a Monthly/Annual segmented toggle on top.
 *
 * Fully data-driven via props so it can be wired to the real pricing API while
 * keeping current-plan / upgrade / downgrade states and i18n in the parent.
 */
import {
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { AnimatePresence, motion } from "framer-motion";

/* ----------------------------------------------------------------------------
 * Public types
 * ------------------------------------------------------------------------- */

export type BillingPeriod = "monthly" | "annual";

export type PlanCtaVariant = "current" | "start" | "upgrade" | "downgrade";

export interface PlanColumnVM {
  id: number;
  name: string;
  /** Price already resolved for the active billing period. */
  price: number;
  /** Optional struck-through reference price (e.g. monthly×12 vs annual). */
  originalPrice?: number | null;
  /** Green marketing badge under the plan name (annual savings). */
  saveBadge?: string | null;
  periodLabel: string;
  cta: {
    label: string;
    variant: PlanCtaVariant;
    disabled: boolean;
    hidden: boolean;
  };
}

export type FeatureCellValue =
  | { kind: "boolean"; value: boolean }
  | { kind: "number"; value: number | null } // null = Unlimited
  | { kind: "text"; value: string };

export interface FeatureRowVM {
  key: string;
  label: string;
  description?: string;
  /** Keyed by plan id. */
  values: Record<number, FeatureCellValue | undefined>;
}

export interface FeatureGroupVM {
  id: string;
  title: string;
  features: FeatureRowVM[];
}

export interface BillingToggleVM {
  show: boolean;
  period: BillingPeriod;
  monthlyLabel: string;
  annualLabel: string;
  onChange: (period: BillingPeriod) => void;
}

interface Props {
  plans: PlanColumnVM[];
  groups: FeatureGroupVM[];
  billing: BillingToggleVM;
  /** Shown when the active billing tab has no plans. */
  emptyMessage?: string;
  onSelect: (planId: number) => void;
  /** Section that is open by default; others collapse on mobile only. */
  unlimitedLabel: string;
}

/* ----------------------------------------------------------------------------
 * Icons (Untitled UI stroke set)
 * ------------------------------------------------------------------------- */

const svgBase = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const CheckCircle = () => (
  <svg {...svgBase} className="sp-ic-check" width="24" height="24" aria-hidden>
    <circle cx="12" cy="12" r="10" />
    <path d="m8.5 12 2.4 2.4L15.5 9.6" />
  </svg>
);

const CheckSmall = () => (
  <svg {...svgBase} width="18" height="18" aria-hidden>
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const Dash = () => (
  <svg {...svgBase} className="sp-ic-dash" width="20" height="20" aria-hidden>
    <path d="M6 12h12" />
  </svg>
);

const HelpCircle = () => (
  <svg {...svgBase} width="16" height="16" aria-hidden>
    <circle cx="12" cy="12" r="10" />
    <path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3" />
    <path d="M12 17h.01" />
  </svg>
);

const ArrowRight = () => (
  <svg {...svgBase} width="20" height="20" className="sp-ic-arrow" aria-hidden>
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
  </svg>
);

const ChevronDown = ({ open }: { open: boolean }) => (
  <svg
    {...svgBase}
    width="20"
    height="20"
    className={`sp-ic-chev${open ? " is-open" : ""}`}
    aria-hidden
  >
    <path d="m6 9 6 6 6-6" />
  </svg>
);

/* ----------------------------------------------------------------------------
 * Helpers
 * ------------------------------------------------------------------------- */

const formatPrice = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);

/* ----------------------------------------------------------------------------
 * Billing toggle — Untitled UI segmented tabs (accessible radiogroup).
 * ------------------------------------------------------------------------- */

function BillingToggle({ billing }: { billing: BillingToggleVM }) {
  const { period, onChange, monthlyLabel, annualLabel } = billing;
  const options: { id: BillingPeriod; label: string }[] = [
    { id: "monthly", label: monthlyLabel },
    { id: "annual", label: annualLabel },
  ];

  const handleKey = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        onChange("annual");
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        onChange("monthly");
      }
    },
    [onChange],
  );

  return (
    <div
      className="sp-toggle"
      role="radiogroup"
      aria-label="Billing period"
      onKeyDown={handleKey}
    >
      {options.map((opt) => {
        const active = period === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            className={`sp-toggle__opt${active ? " is-active" : ""}`}
            onClick={() => onChange(opt.id)}
          >
            {active && (
              <motion.span
                layoutId="sp-toggle-pill"
                className="sp-toggle__pill"
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
              />
            )}
            <span className="sp-toggle__label">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ----------------------------------------------------------------------------
 * Tooltip
 * ------------------------------------------------------------------------- */

function InfoTooltip({ text }: { text: string }) {
  const id = useId();
  return (
    <span className="sp-tip">
      <button
        type="button"
        className="sp-tip__trigger"
        aria-label="More information"
        aria-describedby={id}
      >
        <HelpCircle />
      </button>
      <span role="tooltip" id={id} className="sp-tip__bubble">
        {text}
      </span>
    </span>
  );
}

/* ----------------------------------------------------------------------------
 * CTA button (handles all variants)
 * ------------------------------------------------------------------------- */

function PlanCta({
  cta,
  onClick,
}: {
  cta: PlanColumnVM["cta"];
  onClick: () => void;
}) {
  if (cta.hidden) return <div className="sp-btn-slot" aria-hidden />;
  const variantClass =
    cta.variant === "downgrade"
      ? "is-ghost"
      : cta.variant === "current"
        ? "is-current"
        : "is-primary";
  return (
    <button
      type="button"
      className={`sp-btn ${variantClass}`}
      onClick={onClick}
      disabled={cta.disabled}
    >
      {cta.variant === "current" && (
        <span className="sp-btn__check">
          <CheckSmall />
        </span>
      )}
      <span className="sp-btn__label">{cta.label}</span>
      <span className="sp-btn__arrow">
        <ArrowRight />
      </span>
    </button>
  );
}

/* ----------------------------------------------------------------------------
 * Plan header
 * ------------------------------------------------------------------------- */

function PlanHeader({
  plan,
  period,
  onSelect,
  reserveSaveSlot,
}: {
  plan: PlanColumnVM;
  period: BillingPeriod;
  onSelect: (planId: number) => void;
  /** Keep name/badge row height aligned across columns. */
  reserveSaveSlot: boolean;
}) {
  const showCompare =
    plan.originalPrice != null && plan.originalPrice > plan.price;

  return (
    <div className="sp-head" role="columnheader">
      <div className="sp-head__top">
        <div className="sp-head__name">{plan.name}</div>
        {reserveSaveSlot ? (
          <div className="sp-head__save-slot">
            {plan.saveBadge ? (
              <span className="sp-head__save">{plan.saveBadge}</span>
            ) : null}
          </div>
        ) : null}
      </div>
      <div className="sp-head__content">
        <div className="sp-price" role="status" aria-live="polite">
          <div className="sp-price__line">
            {showCompare && (
              <span className="sp-price__old">
                {formatPrice(plan.originalPrice!)}
              </span>
            )}
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={`${plan.id}-${period}`}
                className="sp-price__amount"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
              >
                {formatPrice(plan.price)}
              </motion.span>
            </AnimatePresence>
          </div>
          <span className="sp-price__period">{plan.periodLabel}</span>
        </div>
        <PlanCta cta={plan.cta} onClick={() => onSelect(plan.id)} />
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------------------
 * Feature value cell
 * ------------------------------------------------------------------------- */

function FeatureCell({
  value,
  planName,
  featureLabel,
  striped,
  unlimitedLabel,
}: {
  value: FeatureCellValue | undefined;
  planName: string;
  featureLabel: string;
  striped: boolean;
  unlimitedLabel: string;
}) {
  const cls = `sp-cell${striped ? " is-striped" : ""}`;

  if (value?.kind === "boolean") {
    return (
      <div className={cls} role="cell">
        <span
          className="sp-cell__icon"
          aria-label={`${featureLabel}: ${value.value ? "included" : "not included"} in ${planName}`}
        >
          {value.value ? <CheckCircle /> : <Dash />}
        </span>
      </div>
    );
  }

  if (value?.kind === "number") {
    const text = value.value === null ? unlimitedLabel : String(value.value);
    return (
      <div className={cls} role="cell">
        <span className="sp-cell__text">{text}</span>
      </div>
    );
  }

  const text = value?.kind === "text" ? value.value : "";
  if (!text) {
    return (
      <div className={cls} role="cell">
        <span
          className="sp-cell__icon"
          aria-label={`${featureLabel}: not included in ${planName}`}
        >
          <Dash />
        </span>
      </div>
    );
  }
  return (
    <div className={cls} role="cell">
      <span className="sp-cell__text">{text}</span>
    </div>
  );
}

/* ----------------------------------------------------------------------------
 * Feature group section — collapsible on mobile, open on desktop.
 * ------------------------------------------------------------------------- */

function FeatureSection({
  group,
  plans,
  unlimitedLabel,
}: {
  group: FeatureGroupVM;
  plans: PlanColumnVM[];
  unlimitedLabel: string;
}) {
  const panelId = useId();
  const hasTitle = group.title.trim().length > 0;

  return (
    <section
      className="sp-section"
      aria-labelledby={hasTitle ? `${group.id}-title` : undefined}
    >
      {hasTitle && (
        <h2 className="sp-section__head">
          <span id={`${group.id}-title`} className="sp-section__title">
            {group.title}
          </span>
          <ChevronDown open />
        </h2>
      )}

      <div id={panelId} role="rowgroup" className="sp-section__panel">
        {group.features.map((feature, i) => {
          const striped = i % 2 === 0;
          return (
            <div
              key={feature.key}
              className={`sp-grid sp-row${striped ? " is-striped" : ""}`}
              role="row"
            >
              <div className="sp-row__label" role="rowheader">
                <span>{feature.label}</span>
                {feature.description && (
                  <InfoTooltip text={feature.description} />
                )}
              </div>
              {plans.map((plan) => (
                <FeatureCell
                  key={plan.id}
                  value={feature.values[plan.id]}
                  planName={plan.name}
                  featureLabel={feature.label}
                  striped={striped}
                  unlimitedLabel={unlimitedLabel}
                />
              ))}
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------------------
 * Main
 * ------------------------------------------------------------------------- */

/** Min comfortable width per column when the full matrix is shown. */
const LABEL_COL_MIN = 168;
const PLAN_COL_MIN = 132;

export default function SubscriptionPlansTable({
  plans,
  groups,
  billing,
  emptyMessage,
  onSelect,
  unlimitedLabel,
}: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"matrix" | "stacked">("matrix");

  // Choose layout from the table's *actual* width and the number of plans:
  // the full matrix needs a label column + a comfortable column per plan,
  // otherwise we fall back to the stacked (per-plan column) layout.
  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const evaluate = (width: number) => {
      const needed = LABEL_COL_MIN + plans.length * PLAN_COL_MIN;
      setMode(width >= needed ? "matrix" : "stacked");
    };

    evaluate(el.clientWidth);

    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) evaluate(entry.contentRect.width);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [plans.length]);

  const gridStyle = {
    ["--sp-n" as string]: String(plans.length),
  } as CSSProperties;
  const reserveSaveSlot = plans.some((p) => Boolean(p.saveBadge));

  return (
    <div className="sp-root" data-mode={mode} ref={rootRef} style={gridStyle}>
      <style>{STYLES}</style>

      {billing.show && (
        <div className="sp-toolbar">
          <BillingToggle billing={billing} />
        </div>
      )}

      {plans.length === 0 ? (
        emptyMessage ? (
          <p className="sp-empty" role="status">
            {emptyMessage}
          </p>
        ) : null
      ) : (
        <div
          className="sp-table"
          role="table"
          aria-label="Compare subscription plans"
        >
          <div className="sp-grid sp-thead" role="row">
            <div className="sp-thead__corner" aria-hidden />
            {plans.map((plan) => (
              <PlanHeader
                key={plan.id}
                plan={plan}
                period={billing.period}
                onSelect={onSelect}
                reserveSaveSlot={reserveSaveSlot}
              />
            ))}
          </div>

          <div className="sp-body">
            {groups.map((group) => (
              <FeatureSection
                key={group.id}
                group={group}
                plans={plans}
                unlimitedLabel={unlimitedLabel}
              />
            ))}
          </div>

          <div className="sp-grid sp-foot" role="row">
            <div className="sp-foot__corner" aria-hidden />
            {plans.map((plan) => (
              <div key={plan.id} className="sp-foot__cell" role="cell">
                <PlanCta cta={plan.cta} onClick={() => onSelect(plan.id)} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ----------------------------------------------------------------------------
 * Theme tokens + styles (scoped under .sp-root). Mirrors the Figma tokens.
 * ------------------------------------------------------------------------- */

const STYLES = `
.sp-root {
  --sp-brand: #7f56d9;
  --sp-brand-hover: #6941c6;
  --sp-brand-text: #6941c6;
  --sp-text-900: #181d27;
  --sp-text-700: #414651;
  --sp-text-600: #535862;
  --sp-text-500: #717680;
  --sp-border: #e9eaeb;
  --sp-stripe: #fafafa;
  --sp-surface: #ffffff;
  --sp-success: #17b26a;
  --sp-error: #b42318;
  --sp-dash: #d5d7da;

  --sp-label-col: 300px;
  --sp-font: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;

  font-family: var(--sp-font);
  color: var(--sp-text-900);
  background: var(--sp-surface);

  /* Respond to the real available width (sidebar-aware), not the viewport. */
  container-type: inline-size;
  container-name: sp;
}

.sp-root *, .sp-root *::before, .sp-root *::after { box-sizing: border-box; }

.sp-root :is(button, [tabindex]):focus-visible {
  outline: none;
  box-shadow: 0 0 0 3px #f4ebff;
  border-radius: 8px;
}

.sp-grid {
  display: grid;
  grid-template-columns: var(--sp-label-col) repeat(var(--sp-n, 4), minmax(0, 1fr));
}

/* —— Toggle —— */
.sp-toolbar { display: flex; justify-content: center; padding: 8px 0 32px; }
.sp-empty {
  margin: 0; padding: 48px 24px; text-align: center;
  font-weight: 500; font-size: 16px; line-height: 24px; color: var(--sp-text-600);
}
.sp-toggle {
  display: inline-flex; align-items: center; gap: 4px; padding: 6px;
  background: var(--sp-stripe); border: 1px solid var(--sp-border); border-radius: 12px;
}
.sp-toggle__opt {
  position: relative; display: inline-flex; align-items: center; justify-content: center;
  min-height: 44px; padding: 8px 16px; border: 0; background: transparent;
  border-radius: 6px; cursor: pointer; font-family: var(--sp-font);
  font-weight: 600; font-size: 16px; line-height: 24px; color: var(--sp-text-500);
  transition: color 0.15s ease;
}
.sp-toggle__opt.is-active { color: var(--sp-text-700); }
.sp-toggle__pill {
  position: absolute; inset: 0; border-radius: 6px; background: var(--sp-surface);
  box-shadow: 0 1px 3px rgba(10,13,18,0.1), 0 1px 2px -1px rgba(10,13,18,0.1); z-index: 0;
}
.sp-toggle__label { position: relative; z-index: 1; }

/* —— Table —— */
.sp-table { width: 100%; }

/* —— Sticky plan header —— */
.sp-thead {
  position: sticky; top: 64px; z-index: 5; background: var(--sp-surface);
  align-items: stretch;
}
.sp-thead__corner {
  grid-column: 1;
  border-bottom: 1px solid var(--sp-border);
}

.sp-head { display: flex; flex-direction: column; min-width: 0; }
.sp-head__top {
  display: flex; flex-direction: column; align-items: flex-start; gap: 8px;
  padding: 0 24px 16px;
  border-bottom: 1px solid var(--sp-border);
}
.sp-head__name {
  font-weight: 600; font-size: 20px; line-height: 30px; color: var(--sp-text-900);
  overflow-wrap: break-word; word-break: break-word; text-wrap: balance;
}
.sp-head__save-slot {
  display: flex; align-items: center; min-height: 22px;
}
.sp-head__save {
  display: inline-flex; align-items: center; padding: 2px 8px;
  border-radius: 6px; background: #ecfdf3; border: 1px solid #abefc6;
  font-family: var(--sp-font); font-weight: 600; font-size: 12px; line-height: 18px;
  color: #067647; white-space: nowrap;
}
.sp-head__content {
  display: flex; flex-direction: column; gap: 24px; padding: 24px 24px 32px;
}

/* —— Price —— */
.sp-price { display: flex; flex-direction: column; }
.sp-price__line {
  display: inline-flex; align-items: baseline; flex-wrap: wrap; gap: 8px;
}
.sp-price__amount {
  font-weight: 600; font-size: 48px; line-height: 60px; letter-spacing: -0.96px;
  color: var(--sp-text-900);
}
.sp-price__old {
  font-weight: 500; font-size: 20px; line-height: 30px;
  color: var(--sp-text-500); text-decoration: line-through;
}
.sp-price__period {
  margin-top: 4px; font-weight: 500; font-size: 16px; line-height: 24px;
  color: var(--sp-text-600);
}

/* —— Buttons —— */
.sp-btn-slot { width: 100%; min-height: 48px; }
.sp-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  width: 100%; min-height: 48px; padding: 12px 18px; border: 2px solid transparent;
  border-radius: 8px; font-family: var(--sp-font); font-weight: 600;
  font-size: 16px; line-height: 24px; cursor: pointer; transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}
.sp-btn__arrow { display: none; align-items: center; }
.sp-btn__check { display: inline-flex; align-items: center; }
.sp-btn.is-primary {
  border-color: transparent; background: var(--sp-brand); color: #fff;
  box-shadow:
    inset 0 -2px 0 0 rgba(10,13,18,0.08),
    0 1px 2px 0 rgba(10,13,18,0.05);
}
.sp-btn.is-primary:hover { background: var(--sp-brand-hover); }
.sp-btn.is-ghost {
  border-color: var(--sp-border); background: var(--sp-surface); color: var(--sp-text-700);
  box-shadow: 0 1px 2px 0 rgba(10,13,18,0.05);
}
.sp-btn.is-ghost:hover { background: var(--sp-stripe); }
.sp-btn.is-current {
  border-color: var(--sp-border); background: var(--sp-stripe);
  color: var(--sp-text-600); cursor: not-allowed;
}
.sp-btn:disabled { cursor: not-allowed; }

/* —— Section —— */
.sp-body { padding-top: 32px; }
.sp-section { border-bottom: 1px solid var(--sp-border); margin-bottom: 40px; }
.sp-section:last-child { margin-bottom: 0; }
.sp-section__head {
  display: flex; align-items: center; gap: 8px; margin: 0; padding: 0 24px 16px;
}
.sp-section__title {
  flex: 1; font-weight: 600; font-size: 14px; line-height: 20px;
  color: var(--sp-brand-text);
}
.sp-ic-chev {
  color: var(--sp-text-500); transition: transform 0.25s ease;
  opacity: 0; pointer-events: none;
}
.sp-ic-chev.is-open { transform: rotate(180deg); }
.sp-section__panel { display: block; }

/* —— Rows —— */
.sp-row { align-items: stretch; }
.sp-row.is-striped { background: var(--sp-stripe); }
.sp-row__label {
  display: flex; align-items: center; gap: 4px; min-height: 40px;
  padding: 8px 24px; font-weight: 500; font-size: 14px; line-height: 20px;
  color: var(--sp-text-900);
}
.sp-row__label > span:first-child { min-width: 0; }

/* —— Value cells —— */
.sp-cell {
  display: flex; align-items: center; justify-content: center; min-height: 40px;
  padding: 8px 24px;
}
.sp-cell.is-striped { background: var(--sp-stripe); }
.sp-cell__text {
  font-weight: 400; font-size: 14px; line-height: 20px; color: var(--sp-text-600);
  text-align: center;
}
.sp-cell__icon { display: inline-flex; }
.sp-ic-check { color: var(--sp-success); }
.sp-ic-dash { color: var(--sp-dash); }

/* —— Tooltip —— */
.sp-tip { position: relative; display: inline-flex; }
.sp-tip__trigger {
  display: inline-flex; align-items: center; justify-content: center;
  width: 24px; height: 24px; padding: 0; border: 0; background: transparent;
  color: var(--sp-text-500); cursor: help; border-radius: 999px;
}
.sp-tip__trigger:hover { color: var(--sp-brand-text); }
.sp-tip__bubble {
  position: absolute; bottom: calc(100% + 8px); left: 50%;
  transform: translateX(-50%) scale(0.96); transform-origin: bottom center;
  width: max-content; max-width: 260px; padding: 8px 12px; border-radius: 8px;
  background: #0a0d12; color: #fff; font-size: 12px; font-weight: 500;
  line-height: 18px; text-align: left;
  box-shadow: 0 12px 16px -4px rgba(10,13,18,0.08), 0 4px 6px -2px rgba(10,13,18,0.03);
  opacity: 0; pointer-events: none; transition: opacity 0.15s ease, transform 0.15s ease;
  z-index: 20;
}
.sp-tip:hover .sp-tip__bubble,
.sp-tip__trigger:focus-visible + .sp-tip__bubble {
  opacity: 1; transform: translateX(-50%) scale(1);
}

/* —— Footer —— */
.sp-foot { padding-top: 40px; padding-bottom: 8px; align-items: stretch; }
.sp-foot__corner { grid-column: 1; }
.sp-foot__cell { display: flex; padding: 0 24px; }

/* ============================================================================
 * Responsive
 *
 * The matrix↔stacked switch is driven by [data-mode] (set in JS from the
 * table's real width AND the plan count via ResizeObserver), so it stays
 * correct no matter how many plans there are or how wide the content area is.
 * Container queries only fine-tune typography/spacing within each mode.
 * ========================================================================== */

/* —— Matrix mode: progressively tighten as the container narrows —— */
@container sp (max-width: 1100px) {
  .sp-root[data-mode="matrix"] {
    --sp-label-col: 220px;
    & .sp-head__top { padding: 0 16px 16px; }
    & .sp-head__name { font-size: 18px; line-height: 30px; }
    & .sp-head__content { padding: 20px 16px 24px; }
    & .sp-price__amount { font-size: 36px; line-height: 44px; }
    & .sp-price__old { font-size: 16px; line-height: 24px; }
    & .sp-row__label, & .sp-cell { padding: 8px 16px; }
    & .sp-section__head { padding: 0 16px 16px; }
    & .sp-foot__cell { padding: 0 16px; }
    & .sp-btn { font-size: 15px; padding: 10px 14px; }
  }
}

@container sp (max-width: 900px) {
  .sp-root[data-mode="matrix"] {
    --sp-label-col: 168px;
    & .sp-head__top { padding: 0 12px 12px; gap: 6px; }
    & .sp-head__name { font-size: 16px; line-height: 26px; }
    & .sp-head__save { font-size: 11px; line-height: 16px; padding: 2px 6px; }
    & .sp-head__content { padding: 16px 12px 20px; gap: 16px; }
    & .sp-price__amount { font-size: 28px; line-height: 36px; letter-spacing: 0; }
    & .sp-price__old { font-size: 14px; line-height: 20px; }
    & .sp-price__period { font-size: 14px; }
    & .sp-row__label, & .sp-cell { padding: 8px 10px; }
    & .sp-section__head { padding: 0 12px 16px; }
    & .sp-foot__cell { padding: 0 10px; }
    & .sp-btn { font-size: 13px; padding: 9px 8px; gap: 4px; }
  }
}

/* —— Stacked mode: per-plan column matrix (no label column) —— */
.sp-root[data-mode="stacked"] {
  & .sp-toolbar { padding: 4px 0 20px; }
  & .sp-toggle { display: flex; width: 100%; }
  & .sp-toggle__opt { flex: 1; min-height: 40px; font-size: 15px; }

  & .sp-grid {
    grid-template-columns: repeat(var(--sp-n, 4), minmax(0, 1fr)); column-gap: 0;
  }

  /* Header: per-plan column (name → underline → price → arrow button). */
  & .sp-thead { top: 0; align-items: stretch; }
  & .sp-thead__corner { display: none; }
  & .sp-head { text-align: center; padding: 0 4px; }
  & .sp-head__top {
    align-items: center; padding: 0 4px 16px;
    border-bottom: 1px solid var(--sp-border);
  }
  & .sp-head__name {
    font-size: 16px; line-height: 22px; font-weight: 600; text-align: center;
  }
  & .sp-head__save { font-size: 11px; line-height: 16px; }
  & .sp-head__content { padding: 24px 0 0; gap: 20px; align-items: center; }
  & .sp-price { align-items: center; width: 100%; }
  & .sp-price__line {
    flex-direction: row; flex-wrap: wrap; justify-content: center;
    align-items: baseline; gap: 4px;
  }
  & .sp-price__amount { font-size: 24px; line-height: 32px; letter-spacing: 0; }
  & .sp-price__old { font-size: 12px; line-height: 18px; }
  & .sp-price__period { margin-top: 0; font-size: 12px; line-height: 18px; }

  /* Full-width brand button, arrow icon only. */
  & .sp-btn-slot { min-height: 0; width: 100%; }
  & .sp-btn { padding: 10px; min-height: 40px; gap: 0; }
  & .sp-btn__label, & .sp-btn__check {
    position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
    overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0;
  }
  & .sp-btn__arrow { display: inline-flex; }
  & .sp-btn.is-ghost .sp-ic-arrow,
  & .sp-btn.is-current .sp-ic-arrow { color: var(--sp-text-700); }

  /* Sections: sticky purple title, full-bleed zebra rows. */
  & .sp-body { padding-top: 8px; }
  & .sp-section { margin-bottom: 0; }
  & .sp-section__head {
    position: sticky; top: 0; z-index: 4; background: var(--sp-surface);
    padding: 16px; justify-content: space-between;
  }
  & .sp-section__title { flex: 0 1 auto; }
  & .sp-ic-chev { opacity: 1; pointer-events: auto; color: var(--sp-brand-text); }

  /* Feature row: full-width label, then a row of N value cells. */
  & .sp-grid.sp-row {
    grid-template-columns: repeat(var(--sp-n, 4), minmax(0, 1fr));
    padding: 8px 16px; row-gap: 8px; align-items: start;
  }
  & .sp-row.is-striped { background: var(--sp-stripe); }
  & .sp-row__label {
    grid-column: 1 / -1; min-height: 0; padding: 0;
    font-size: 14px; line-height: 20px; font-weight: 500; color: var(--sp-text-900);
  }
  & .sp-cell { padding: 0 2px; min-height: 40px; }
  & .sp-cell.is-striped { background: transparent; }
  & .sp-cell__text { font-size: 14px; line-height: 20px; text-wrap: balance; }

  /* CTAs live in the header here, so drop the footer row. */
  & .sp-foot { display: none; }
}

/* Stacked mode on narrow phones: tighten so N columns always fit. */
@container sp (max-width: 480px) {
  .sp-root[data-mode="stacked"] {
    & .sp-head { padding: 0 2px; }
    & .sp-head__top { padding: 0 2px 12px; }
    & .sp-head__name { font-size: 15px; }
    & .sp-head__content { padding: 16px 0 0; gap: 16px; }
    & .sp-price__amount { font-size: 22px; line-height: 30px; }
    & .sp-section__head { padding: 14px 12px; }
    & .sp-grid.sp-row { padding: 8px 12px; }
    & .sp-cell { padding: 0 1px; }
    & .sp-cell__text { font-size: 13px; }
  }
}

@container sp (max-width: 360px) {
  .sp-root[data-mode="stacked"] {
    & .sp-head__name { font-size: 14px; }
    & .sp-price__amount { font-size: 20px; line-height: 28px; }
    & .sp-section__head { padding: 12px 10px; }
    & .sp-grid.sp-row { padding: 8px 10px; }
    & .sp-cell__text { font-size: 12px; line-height: 16px; }
    & .sp-btn { padding: 8px; min-height: 36px; }
  }
}

@media (prefers-reduced-motion: reduce) {
  .sp-root *, .sp-root *::before, .sp-root *::after {
    transition-duration: 0.01ms !important; animation-duration: 0.01ms !important;
  }
}
`;
