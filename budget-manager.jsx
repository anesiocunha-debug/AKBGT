import { useState, useEffect } from "react";

const CATEGORIES = [
  { id: "renda", label: "Renda / Hipoteca", icon: "🏠", color: "#E07A5F" },
  { id: "alimentacao", label: "Alimentação", icon: "🛒", color: "#F2CC8F" },
  { id: "educacao", label: "Educação", icon: "📚", color: "#81B29A" },
  { id: "trabalhadora", label: "Salário Trabalhadora de Casa", icon: "🧹", color: "#9B8EC4" },
  { id: "servicos", label: "Serviços (Água, Luz, Internet)", icon: "💡", color: "#3DA9CF" },
  { id: "lazer", label: "Lazer", icon: "🎉", color: "#F4845F" },
  { id: "dividas", label: "Dívidas", icon: "📉", color: "#E05F8E" },
  { id: "outros", label: "Outros", icon: "📦", color: "#A0A0A0" },
  { id: "family", label: "Family Support", icon: "👨‍👩‍👧", color: "#F4A261" },
];

const MONTHS = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];

const fmt = (v) => Number(v || 0).toLocaleString("pt-AO", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function BudgetApp() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth());
  const [year, setYear] = useState(now.getFullYear());
  const [income, setIncome] = useState("");
  const [budgets, setBudgets] = useState(() => Object.fromEntries(CATEGORIES.map(c => [c.id, ""])));
  const [actuals, setActuals] = useState(() => Object.fromEntries(CATEGORIES.map(c => [c.id, ""])));
  const [tab, setTab] = useState("dashboard");
  const [notes, setNotes] = useState(() => Object.fromEntries(CATEGORIES.map(c => [c.id, ""])));

  const totalBudget = CATEGORIES.reduce((s, c) => s + Number(budgets[c.id] || 0), 0);
  const totalActual = CATEGORIES.reduce((s, c) => s + Number(actuals[c.id] || 0), 0);
  const incomeNum = Number(income || 0);
  const remaining = incomeNum - totalActual;
  const budgetRemaining = incomeNum - totalBudget;
  const savingsRate = incomeNum > 0 ? ((remaining / incomeNum) * 100).toFixed(1) : 0;

  const getStatus = (cat) => {
    const b = Number(budgets[cat] || 0);
    const a = Number(actuals[cat] || 0);
    if (b === 0 && a === 0) return "empty";
    if (a > b && b > 0) return "over";
    if (a >= b * 0.85 && b > 0) return "warning";
    return "ok";
  };

  const statusColor = { over: "#E07A5F", warning: "#F2CC8F", ok: "#81B29A", empty: "#ccc" };
  const statusLabel = { over: "Excedido", warning: "Atenção", ok: "OK", empty: "—" };

  return (
    <div style={{
      fontFamily: "'Georgia', serif",
      minHeight: "100vh",
      background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
      color: "#f0ece4",
      padding: "0",
    }}>
      {/* Header */}
      <div style={{
        background: "rgba(255,255,255,0.04)",
        borderBottom: "1px solid rgba(255,255,255,0.08)",
        padding: "20px 24px 16px",
        backdropFilter: "blur(10px)",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
          <div>
            <div style={{ fontSize: 11, letterSpacing: 3, color: "#9B8EC4", textTransform: "uppercase", marginBottom: 4 }}>Gestão Doméstica</div>
            <h1 style={{ margin: 0, fontSize: 26, fontWeight: "normal", letterSpacing: -0.5 }}>
              Orçamento <span style={{ color: "#F2CC8F" }}>{MONTHS[month]}</span> {year}
            </h1>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <select value={month} onChange={e => setMonth(Number(e.target.value))} style={selectStyle}>
              {MONTHS.map((m, i) => <option key={i} value={i}>{m}</option>)}
            </select>
            <select value={year} onChange={e => setYear(Number(e.target.value))} style={selectStyle}>
              {[2024,2025,2026,2027].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 4, marginTop: 16 }}>
          {[["dashboard","📊 Dashboard"],["plano","📋 Plano"],["actual","💳 Despesas"]].map(([key, label]) => (
            <button key={key} onClick={() => setTab(key)} style={{
              ...tabBtn,
              background: tab === key ? "#F2CC8F" : "rgba(255,255,255,0.06)",
              color: tab === key ? "#1a1a2e" : "#f0ece4",
              fontWeight: tab === key ? "bold" : "normal",
            }}>{label}</button>
          ))}
        </div>
      </div>

      <div style={{ padding: "20px 24px", maxWidth: 680, margin: "0 auto" }}>

        {/* INCOME ROW */}
        <div style={{
          background: "rgba(242,204,143,0.1)",
          border: "1px solid rgba(242,204,143,0.25)",
          borderRadius: 12,
          padding: "14px 18px",
          marginBottom: 20,
          display: "flex",
          alignItems: "center",
          gap: 16,
          flexWrap: "wrap",
        }}>
          <span style={{ fontSize: 20 }}>💰</span>
          <span style={{ flex: 1, fontStyle: "italic", color: "#F2CC8F", fontSize: 15 }}>Rendimento Mensal Total</span>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ color: "#9B8EC4", fontSize: 13 }}>Kz</span>
            <input
              type="number"
              value={income}
              onChange={e => setIncome(e.target.value)}
              placeholder="0"
              style={inputStyle}
            />
          </div>
        </div>

        {/* DASHBOARD TAB */}
        {tab === "dashboard" && (
          <div>
            {/* Summary Cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12, marginBottom: 20 }}>
              <SummaryCard label="Orçamento Total" value={`Kz ${fmt(totalBudget)}`} sub={`Sobra: Kz ${fmt(budgetRemaining)}`} color="#9B8EC4" />
              <SummaryCard label="Despesas Reais" value={`Kz ${fmt(totalActual)}`} sub={`Saldo: Kz ${fmt(remaining)}`} color={remaining < 0 ? "#E07A5F" : "#81B29A"} />
              <SummaryCard label="Taxa de Poupança" value={`${savingsRate}%`} sub="do rendimento" color="#3DA9CF" />
              <SummaryCard label="Desvio Orçamental" value={`Kz ${fmt(Math.abs(totalActual - totalBudget))}`} sub={totalActual > totalBudget ? "⚠ Excedido" : "✓ Dentro do plano"} color={totalActual > totalBudget ? "#E07A5F" : "#81B29A"} />
            </div>

            {/* Progress bars per category */}
            <div style={{ background: "rgba(255,255,255,0.04)", borderRadius: 12, padding: "16px 18px" }}>
              <div style={{ fontSize: 11, letterSpacing: 2, color: "#9B8EC4", textTransform: "uppercase", marginBottom: 14 }}>Execução por Categoria</div>
              {CATEGORIES.map(cat => {
                const b = Number(budgets[cat.id] || 0);
                const a = Number(actuals[cat.id] || 0);
                const pct = b > 0 ? Math.min((a / b) * 100, 100) : 0;
                const over = b > 0 && a > b;
                const st = getStatus(cat.id);
                return (
                  <div key={cat.id} style={{ marginBottom: 14 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5, fontSize: 13 }}>
                      <span>{cat.icon} {cat.label}</span>
                      <span style={{ color: statusColor[st], fontSize: 12 }}>
                        Kz {fmt(a)} / {b > 0 ? `Kz ${fmt(b)}` : "—"}
                        {over && " 🔴"}
                      </span>
                    </div>
                    <div style={{ background: "rgba(255,255,255,0.08)", borderRadius: 99, height: 7, overflow: "hidden" }}>
                      <div style={{
                        width: `${pct}%`,
                        height: "100%",
                        background: over ? "#E07A5F" : cat.color,
                        borderRadius: 99,
                        transition: "width 0.4s ease",
                      }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* PLANO TAB */}
        {tab === "plano" && (
          <div>
            <div style={{ fontSize: 12, color: "#9B8EC4", marginBottom: 16, fontStyle: "italic" }}>
              Define o valor orçamentado para cada categoria este mês.
            </div>
            {CATEGORIES.map(cat => (
              <CategoryRow
                key={cat.id}
                cat={cat}
                value={budgets[cat.id]}
                onChange={v => setBudgets(p => ({ ...p, [cat.id]: v }))}
                label="Orçamento"
              />
            ))}
            <TotalRow label="Total Orçamentado" total={totalBudget} income={incomeNum} />
          </div>
        )}

        {/* ACTUAL TAB */}
        {tab === "actual" && (
          <div>
            <div style={{ fontSize: 12, color: "#9B8EC4", marginBottom: 16, fontStyle: "italic" }}>
              Regista o que já foi efectivamente gasto em cada categoria.
            </div>
            {CATEGORIES.map(cat => {
              const st = getStatus(cat.id);
              return (
                <div key={cat.id}>
                  <CategoryRow
                    cat={cat}
                    value={actuals[cat.id]}
                    onChange={v => setActuals(p => ({ ...p, [cat.id]: v }))}
                    label="Gasto Real"
                    badge={st !== "empty" ? { label: statusLabel[st], color: statusColor[st] } : null}
                  />
                  <input
                    type="text"
                    placeholder="Nota (ex: factura ENDE, supermercado Maxi...)"
                    value={notes[cat.id]}
                    onChange={e => setNotes(p => ({ ...p, [cat.id]: e.target.value }))}
                    style={{ ...noteStyle, marginTop: -8, marginBottom: 12 }}
                  />
                </div>
              );
            })}
            <TotalRow label="Total Gasto" total={totalActual} income={incomeNum} />
          </div>
        )}
      </div>
    </div>
  );
}

function SummaryCard({ label, value, sub, color }) {
  return (
    <div style={{
      background: "rgba(255,255,255,0.04)",
      border: `1px solid ${color}33`,
      borderRadius: 12,
      padding: "14px 16px",
    }}>
      <div style={{ fontSize: 11, color: "#aaa", letterSpacing: 1, textTransform: "uppercase", marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 20, color, fontWeight: "bold", fontFamily: "monospace" }}>{value}</div>
      <div style={{ fontSize: 11, color: "#888", marginTop: 4 }}>{sub}</div>
    </div>
  );
}

function CategoryRow({ cat, value, onChange, label, badge }) {
  return (
    <div style={{
      background: "rgba(255,255,255,0.04)",
      border: "1px solid rgba(255,255,255,0.07)",
      borderRadius: 10,
      padding: "12px 16px",
      marginBottom: 10,
      display: "flex",
      alignItems: "center",
      gap: 12,
      flexWrap: "wrap",
    }}>
      <span style={{ fontSize: 22 }}>{cat.icon}</span>
      <div style={{ flex: 1, minWidth: 140 }}>
        <div style={{ fontSize: 13, marginBottom: 2 }}>{cat.label}</div>
        <div style={{ fontSize: 11, color: "#888" }}>{label}</div>
      </div>
      {badge && (
        <span style={{
          fontSize: 10,
          background: badge.color + "22",
          color: badge.color,
          border: `1px solid ${badge.color}55`,
          borderRadius: 99,
          padding: "2px 8px",
          letterSpacing: 1,
        }}>{badge.label}</span>
      )}
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <span style={{ color: "#9B8EC4", fontSize: 12 }}>Kz</span>
        <input
          type="number"
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder="0"
          style={inputStyle}
        />
      </div>
    </div>
  );
}

function TotalRow({ label, total, income }) {
  const diff = income - total;
  return (
    <div style={{
      background: "rgba(155,142,196,0.1)",
      border: "1px solid rgba(155,142,196,0.25)",
      borderRadius: 10,
      padding: "14px 16px",
      marginTop: 4,
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
    }}>
      <span style={{ color: "#9B8EC4", fontSize: 14, fontStyle: "italic" }}>{label}</span>
      <div style={{ textAlign: "right" }}>
        <div style={{ fontSize: 18, fontFamily: "monospace", fontWeight: "bold" }}>Kz {Number(total).toLocaleString("pt-AO", { minimumFractionDigits: 2 })}</div>
        {income > 0 && (
          <div style={{ fontSize: 11, color: diff < 0 ? "#E07A5F" : "#81B29A", marginTop: 2 }}>
            {diff < 0 ? `⚠ Excede em Kz ${Math.abs(diff).toLocaleString("pt-AO")}` : `Sobra Kz ${diff.toLocaleString("pt-AO")}`}
          </div>
        )}
      </div>
    </div>
  );
}

const selectStyle = {
  background: "rgba(255,255,255,0.08)",
  border: "1px solid rgba(255,255,255,0.15)",
  color: "#f0ece4",
  borderRadius: 8,
  padding: "6px 10px",
  fontSize: 13,
  cursor: "pointer",
  outline: "none",
};

const tabBtn = {
  border: "none",
  borderRadius: 8,
  padding: "7px 14px",
  fontSize: 12,
  cursor: "pointer",
  letterSpacing: 0.3,
  transition: "all 0.2s",
};

const inputStyle = {
  background: "rgba(255,255,255,0.07)",
  border: "1px solid rgba(255,255,255,0.12)",
  color: "#f0ece4",
  borderRadius: 8,
  padding: "7px 10px",
  fontSize: 14,
  width: 110,
  outline: "none",
  fontFamily: "monospace",
};

const noteStyle = {
  background: "rgba(255,255,255,0.03)",
  border: "1px solid rgba(255,255,255,0.07)",
  color: "#aaa",
  borderRadius: 8,
  padding: "7px 12px",
  fontSize: 12,
  width: "100%",
  outline: "none",
  boxSizing: "border-box",
  fontStyle: "italic",
};
