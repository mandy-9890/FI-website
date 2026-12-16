import { useEffect, useMemo, useRef, useState } from "react";
import Reveal from "../components/Reveal.jsx";

function toDateInputValue(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function calcTerms(invoiceDate, dueDate) {
  const a = new Date(invoiceDate);
  const b = new Date(dueDate);
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return "";
  const diff = Math.round((b - a) / (1000 * 60 * 60 * 24));
  if (diff === 0) return "Due on receipt";
  return `Net ${diff}`;
}

function invoiceNoFromDueDate(dueDate, current = "") {
  const d = new Date(dueDate);
  const year = Number.isNaN(d.getTime()) ? new Date().getFullYear() : d.getFullYear();
  const m = String(current || "").match(/^INV-(\d{4})-(.+)$/);
  const suffix = m ? m[2] : "001";
  return `INV-${year}-${suffix}`;
}

const currentYear = new Date().getFullYear();
const now = new Date();
const monthStart = toDateInputValue(new Date(now.getFullYear(), now.getMonth(), 1));
const monthEnd = toDateInputValue(new Date(now.getFullYear(), now.getMonth() + 1, 0));

const initial = {
  sellerName: "",
  sellerBusiness: "",
  sellerAddress: "",
  showGst: false,
  gstin: "",
  pan: "",
  invoiceNo: invoiceNoFromDueDate(monthEnd, ""),
  invoiceDate: monthStart,
  dueDate: monthEnd,
  paymentTerms: calcTerms(monthStart, monthEnd),
  billToName: "",
  billToAddress: "",
  placeOfSupply: "Other country(96)",
  items: [
    {
      description: "Research Analyst Fee",
      note: "",
      sac: "",
      qty: 1,
      amount: 100,
    },
  ],
  currency: "USD",
  lut: "",
  phone: "",
  email: "",
};

const REMARK_PRESETS = [
  {
    code: "P1006",
    text: "business and management consultancy and public relations services",
    sac: "998312",
  },
  {
    code: "P1016",
    text: "Market research and public opinion polling service",
    sac: "998371",
  },
];

function amountToWords(amount, currency) {
  const n = Math.floor(Math.abs(Number(amount) || 0));
  const cents = Math.round((Math.abs(Number(amount) || 0) - n) * 100);
  const ones = [
    "",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
    "Ten",
    "Eleven",
    "Twelve",
    "Thirteen",
    "Fourteen",
    "Fifteen",
    "Sixteen",
    "Seventeen",
    "Eighteen",
    "Nineteen",
  ];
  const tens = [
    "",
    "",
    "Twenty",
    "Thirty",
    "Forty",
    "Fifty",
    "Sixty",
    "Seventy",
    "Eighty",
    "Ninety",
  ];
  const chunk = (num) => {
    let s = "";
    if (num >= 100) {
      s += ones[Math.floor(num / 100)] + " Hundred ";
      num %= 100;
    }
    if (num >= 20) {
      s += tens[Math.floor(num / 10)] + " ";
      num %= 10;
    }
    if (num > 0) s += ones[num] + " ";
    return s;
  };
  const toWords = (num) => {
    if (num === 0) return "Zero";
    let s = "";
    if (num >= 1000000) {
      s += chunk(Math.floor(num / 1000000)) + "Million ";
      num %= 1000000;
    }
    if (num >= 1000) {
      s += chunk(Math.floor(num / 1000)) + "Thousand ";
      num %= 1000;
    }
    s += chunk(num);
    return s.trim();
  };
  const unit = currency === "USD" ? "Dollars" : currency;
  let out = `${toWords(n)} ${unit}`;
  if (cents > 0) out += ` and ${toWords(cents)} Cents`;
  return out + " Only";
}

async function saveInvoiceAsPdf(element, filename) {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import("html2canvas"),
    import("jspdf"),
  ]);

  // Replace form fields with static text so the PDF never shows browser input/date UI.
  const clone = element.cloneNode(true);
  const originalFields = element.querySelectorAll("input, textarea");
  const clonedFields = clone.querySelectorAll("input, textarea");

  originalFields.forEach((original, i) => {
    const clonedField = clonedFields[i];
    if (!clonedField) return;

    const cs = window.getComputedStyle(original);
    const text = document.createElement("span");
    text.textContent = original.value || "";
    text.style.display = original.tagName === "TEXTAREA" ? "block" : "inline-block";
    text.style.whiteSpace = "pre-wrap";
    text.style.width = cs.width;
    text.style.fontFamily = cs.fontFamily;
    text.style.fontSize = cs.fontSize;
    text.style.fontWeight = cs.fontWeight;
    text.style.lineHeight = cs.lineHeight;
    text.style.letterSpacing = cs.letterSpacing;
    text.style.color = cs.color;
    text.style.textAlign = cs.textAlign;
    text.style.background = "transparent";
    text.style.border = "none";
    text.style.padding = "0";
    text.style.margin = "0";
    text.style.verticalAlign = "baseline";
    clonedField.replaceWith(text);
  });

  clone.style.position = "fixed";
  clone.style.left = "-10000px";
  clone.style.top = "0";
  clone.style.width = `${element.offsetWidth}px`;
  clone.style.boxShadow = "none";
  clone.style.border = "none";
  clone.style.borderRadius = "0";
  clone.style.margin = "0";
  document.body.appendChild(clone);

  try {
    const canvas = await html2canvas(clone, {
      scale: 2,
      backgroundColor: "#ffffff",
      useCORS: true,
      logging: false,
      windowWidth: element.offsetWidth,
    });

    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 10;
    const contentHeight = pageHeight - margin * 2;
    const imgWidth = pageWidth - margin * 2;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    const imgData = canvas.toDataURL("image/jpeg", 0.98);

    let heightLeft = imgHeight;
    let position = margin;
    pdf.addImage(imgData, "JPEG", margin, position, imgWidth, imgHeight);
    heightLeft -= contentHeight;

    while (heightLeft > 0) {
      position = heightLeft - imgHeight + margin;
      pdf.addPage();
      pdf.addImage(imgData, "JPEG", margin, position, imgWidth, imgHeight);
      heightLeft -= contentHeight;
    }

    pdf.save(`${filename || "Invoice"}.pdf`);
  } finally {
    document.body.removeChild(clone);
  }
}

export default function Invoicing() {
  const [inv, setInv] = useState(initial);
  const [preview, setPreview] = useState(false);
  const [savingPdf, setSavingPdf] = useState(false);
  const originalTitleRef = useRef(typeof document !== "undefined" ? document.title : "");

  useEffect(() => {
    // Browser "Save as PDF" uses the document title as the default filename.
    document.title = inv.invoiceNo || "Invoice";
    return () => {
      document.title = originalTitleRef.current;
    };
  }, [inv.invoiceNo]);

  const set = (key) => (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setInv((v) => {
      const next = { ...v, [key]: value };
      if (key === "invoiceDate" || key === "dueDate") {
        next.paymentTerms = calcTerms(next.invoiceDate, next.dueDate) || next.paymentTerms;
      }
      if (key === "dueDate") {
        next.invoiceNo = invoiceNoFromDueDate(next.dueDate, v.invoiceNo);
      }
      return next;
    });
  };

  const updateItem = (idx, key, value) => {
    setInv((v) => {
      const items = v.items.map((it, i) =>
        i === idx ? { ...it, [key]: value } : it
      );
      return { ...v, items };
    });
  };

  const addItem = () => {
    setInv((v) => ({
      ...v,
      items: [...v.items, { description: "", note: "", sac: "", qty: 1, amount: 0 }],
    }));
  };

  const applyRemark = (idx, preset) => {
    setInv((v) => ({
      ...v,
      items: v.items.map((it, i) =>
        i === idx
          ? {
              ...it,
              note: `${preset.code} - ${preset.text}`,
              sac: preset.sac || "",
            }
          : it
      ),
    }));
  };

  const addResearchAnalystPreset = () => {
    setInv((v) => ({
      ...v,
      items: [
        ...v.items,
        {
          description: "Research Analyst Fee",
          note: "",
          sac: "",
          qty: 1,
          amount: 100,
        },
      ],
    }));
  };

  const removeItem = (idx) => {
    setInv((v) => ({
      ...v,
      items: v.items.filter((_, i) => i !== idx),
    }));
  };

  const total = useMemo(
    () => inv.items.reduce((sum, it) => sum + (Number(it.amount) || 0), 0),
    [inv.items]
  );

  const handleSavePdf = async () => {
    if (!preview) setPreview(true);
    setSavingPdf(true);

    // Wait for preview mode to render before capturing the invoice.
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve))
    );

    try {
      const sheet = document.getElementById("invoice-sheet");
      if (sheet) await saveInvoiceAsPdf(sheet, inv.invoiceNo || "Invoice");
    } finally {
      setSavingPdf(false);
    }
  };

  return (
    <>
      <header className="inv-standalone-bar">
        <div className="container inv-standalone-inner">
          <img
            src="/futurex-logo.png"
            alt="Futurex Insights LLC"
            className="inv-standalone-logo"
          />
          <span className="inv-standalone-title">Invoice Generator</span>
        </div>
      </header>

      <section className="page-hero invoice-hero">
        <div className="container">
          <span className="eyebrow">Futurex Insights LLC</span>
          <h1>
            Invoice <span className="gradient-text">Generator</span>
          </h1>
          <p className="section-sub">
            Create and edit a professional invoice. Pick dates from the calendar,
            preview the final layout, and print or save as PDF.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <Reveal>
            <div className="invoice-toolbar">
              <div className="invoice-toolbar-left">
                <span className="invoice-toolbar-hint">
                  {preview ? "Preview mode — this is how the invoice will look." : "All fields are editable. Dates use the calendar picker."}
                </span>
              </div>
              <div className="invoice-toolbar-actions">
                <button
                  type="button"
                  className={`btn btn-preview btn-sm ${preview ? "is-active" : ""}`}
                  onClick={() => setPreview((p) => !p)}
                >
                  {preview ? "Edit" : "Preview"}
                </button>
                {!preview && (
                  <>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={addResearchAnalystPreset}>
                      + Research Analyst
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={addItem}>
                      + Add Item
                    </button>
                  </>
                )}
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={handleSavePdf}
                  disabled={savingPdf}
                >
                  {savingPdf ? "Saving..." : "Save in PDF"}
                </button>
              </div>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <div className={`invoice-sheet ${preview ? "is-preview" : ""}`} id="invoice-sheet">
              <div className="inv-top">
                <div className="inv-seller">
                  <div className="inv-field-block">
                    <input
                      className="inv-input inv-seller-name"
                      readOnly={preview}
                      value={inv.sellerName}
                      onChange={set("sellerName")}
                      aria-label="Name"
                      placeholder="Name"
                    />
                    {!preview && <div className="inv-hint">Fill name as shows in bank statement</div>}
                  </div>
                  {inv.showGst && (
                    <div className="inv-field-block">
                      <input
                        className="inv-input inv-seller-business"
                        readOnly={preview}
                        value={inv.sellerBusiness}
                        onChange={set("sellerBusiness")}
                        aria-label="Name"
                        placeholder="Name"
                      />
                    </div>
                  )}
                  <div className="inv-field-block">
                    <textarea
                      className="inv-input inv-textarea inv-seller-address" readOnly={preview}
                      value={inv.sellerAddress}
                      onChange={set("sellerAddress")}
                      aria-label="Address"
                      rows={3}
                      placeholder="Address"
                    />
                    {!preview && <div className="inv-hint">Put your address</div>}
                  </div>

                  {(!preview || (inv.showGst && inv.gstin)) && (
                    <div className={`inv-meta-line inv-gst-row ${(!inv.showGst || !inv.gstin) ? "inv-gst-row-optional" : ""}`}>
                      <span className="inv-meta-label">GSTIN:</span>
                      {!preview ? (
                        <>
                          <div className="inv-gst-controls inv-no-print">
                            <label className="inv-radio">
                              <input
                                type="radio"
                                name="showGst"
                                checked={inv.showGst === true}
                                onChange={() => setInv((v) => ({ ...v, showGst: true }))}
                              />
                              <span>Yes</span>
                            </label>
                            <label className="inv-radio">
                              <input
                                type="radio"
                                name="showGst"
                                checked={inv.showGst === false}
                                onChange={() => setInv((v) => ({ ...v, showGst: false, gstin: "" }))}
                              />
                              <span>No</span>
                            </label>
                            {inv.showGst && (
                              <input
                                className="inv-input inv-inline inv-gst-input"
                                value={inv.gstin}
                                onChange={set("gstin")}
                                aria-label="GSTIN"
                                placeholder="Enter GSTIN"
                              />
                            )}
                          </div>
                          {inv.showGst && inv.gstin && (
                            <span className="inv-preview-value inv-print-only">{inv.gstin}</span>
                          )}
                        </>
                      ) : (
                        <span className="inv-preview-value">{inv.gstin}</span>
                      )}
                    </div>
                  )}

                  {(!preview || inv.pan) && (
                    <div className={`inv-meta-line ${!inv.pan ? "inv-print-hide-empty" : ""}`}>
                      <span className="inv-meta-label">PAN:</span>
                      <input className="inv-input inv-inline" value={inv.pan} onChange={set("pan")} aria-label="PAN" placeholder="PAN" readOnly={preview} />
                    </div>
                  )}
                </div>

                <div className="inv-title-block">
                  <div className="inv-title">INVOICE</div>
                  <div className="inv-title-fields">
                    <label className="inv-field-row">
                      <span>Invoice #:</span>
                      <input className="inv-input" value={inv.invoiceNo} onChange={set("invoiceNo")} readOnly={preview} />
                    </label>
                    <label className="inv-field-row">
                      <span>Invoice Date:</span>
                      <input className="inv-input inv-date" type="date" value={inv.invoiceDate} onChange={set("invoiceDate")} readOnly={preview} />
                    </label>
                    <label className="inv-field-row">
                      <span>Due Date:</span>
                      <input className="inv-input inv-date" type="date" value={inv.dueDate} onChange={set("dueDate")} readOnly={preview} />
                    </label>
                    <label className="inv-field-row">
                      <span>Payment terms:</span>
                      <input
                        className="inv-input"
                        value={inv.paymentTerms}
                        readOnly
                        aria-label="Payment terms (auto-calculated)"
                        title="Auto-calculated from Invoice Date and Due Date"
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="inv-divider" />

              <div className="inv-bill-row">
                <div className="inv-bill">
                  <div className="inv-bill-head">
                    <div className="inv-section-label">Bill to:</div>
                    {!preview && (
                      <div className="inv-presets inv-no-print">
                        <span className="inv-presets-label">Preset:</span>
                        <button
                          type="button"
                          className="inv-preset-btn"
                          onClick={() =>
                            setInv((v) => ({
                              ...v,
                              billToName: "TopstepTrader LLC",
                              billToAddress:
                                "5900 BALCONES DRIVE SUITE 100\nAUSTIN, TX 78731\nUnited States",
                              placeOfSupply: "Other country(96)",
                            }))
                          }
                        >
                          Topstep
                        </button>
                      </div>
                    )}
                  </div>
                  <input
                    className="inv-input inv-bill-name"
                    readOnly={preview}
                    value={inv.billToName}
                    onChange={set("billToName")}
                    aria-label="Company name"
                    placeholder="Company name"
                  />
                  <textarea
                    className="inv-input inv-textarea"
                    value={inv.billToAddress}
                    onChange={set("billToAddress")}
                    aria-label="Company address"
                    rows={3}
                    placeholder="Company address"
                    readOnly={preview}
                  />
                  {(!preview || inv.placeOfSupply) && (
                    <div className={`inv-meta-line inv-supply ${!inv.placeOfSupply ? "inv-print-hide-empty" : ""}`}>
                      <span className="inv-meta-label">Place of supply :</span>
                      <input className="inv-input inv-inline" value={inv.placeOfSupply} onChange={set("placeOfSupply")} aria-label="Place of supply" readOnly={preview} placeholder="Place of supply" />
                    </div>
                  )}
                </div>
              </div>

              <div className="inv-table-wrap">
                <table className="inv-table">
                  <thead>
                    <tr>
                      <th className="inv-th inv-th-num">
                        <input className="inv-input inv-th-input" value="#" readOnly aria-label="Column number" />
                      </th>
                      <th className="inv-th inv-th-desc">
                        <input className="inv-input inv-th-input" defaultValue="Items" aria-label="Items column label" readOnly={preview} />
                      </th>
                      <th className="inv-th inv-th-sac">
                        <input className="inv-input inv-th-input inv-th-center" defaultValue="SAC/HSN" aria-label="SAC/HSN column label" readOnly={preview} />
                      </th>
                      <th className="inv-th inv-th-qty">
                        <input className="inv-input inv-th-input inv-th-center" defaultValue="Qty" aria-label="Qty column label" readOnly={preview} />
                      </th>
                      <th className="inv-th inv-th-amt">
                        <div className="inv-th-amt-wrap">
                          <input className="inv-input inv-th-input inv-th-right" defaultValue="Amount" aria-label="Amount column label" readOnly={preview} />
                          <span className="inv-th-curr">(</span>
                          <input
                            className="inv-input inv-th-input inv-th-curr"
                            value={inv.currency}
                            onChange={set("currency")}
                            aria-label="Currency"
                            readOnly={preview}
                          />
                          <span className="inv-th-curr">)</span>
                        </div>
                      </th>
                      {!preview && (
                        <th className="inv-th inv-th-act inv-no-print">
                          <div className="inv-th-act-group">
                            <button
                              type="button"
                              className="inv-add-row"
                              onClick={addItem}
                              aria-label="Add item row"
                              title="Add row"
                            >
                              +
                            </button>
                            <button
                              type="button"
                              className="inv-preset-mini"
                              onClick={() =>
                                setInv((v) => ({
                                  ...v,
                                  items: [
                                    ...v.items,
                                    {
                                      description: "Research Analyst Fee",
                                      note: "",
                                      sac: "",
                                      qty: 1,
                                      amount: 100,
                                    },
                                  ],
                                }))
                              }
                              aria-label="Add Research Analyst preset row"
                              title="Add Research Analyst preset"
                            >
                              RA
                            </button>
                          </div>
                        </th>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {inv.items.map((it, idx) => (
                      <tr key={idx}>
                        <td className="inv-td inv-td-num">{idx + 1}.</td>
                        <td className="inv-td">
                          <input
                            className="inv-input inv-item-desc"
                            value={it.description}
                            onChange={(e) => updateItem(idx, "description", e.target.value)}
                            placeholder="Item description"
                            aria-label={`Item ${idx + 1} description`}
                            readOnly={preview}
                          />
                          <div className="inv-remarks-label">Remarks</div>
                          <textarea
                            className="inv-input inv-textarea inv-item-note"
                            value={it.note}
                            onChange={(e) => updateItem(idx, "note", e.target.value)}
                            placeholder="Select any remarks from below or type"
                            aria-label={`Item ${idx + 1} remarks`}
                            rows={2}
                            readOnly={preview}
                          />
                          {!preview && (
                            <div className="inv-remark-presets">
                              {REMARK_PRESETS.map((p) => (
                                <button
                                  key={p.code}
                                  type="button"
                                  className={`inv-remark-preset ${it.note === `${p.code} - ${p.text}` ? "is-selected" : ""}`}
                                  onClick={() => applyRemark(idx, p)}
                                  title={p.sac ? `${p.code} - SAC ${p.sac}` : p.code}
                                >
                                  {p.code}
                                </button>
                              ))}
                            </div>
                          )}
                        </td>
                        <td className="inv-td inv-td-sac">
                          <input
                            className="inv-input inv-sac-input"
                            value={it.sac || ""}
                            onChange={(e) => updateItem(idx, "sac", e.target.value)}
                            placeholder="SAC/HSN"
                            aria-label={`Item ${idx + 1} SAC/HSN`}
                            readOnly={preview}
                          />
                        </td>
                        <td className="inv-td inv-td-qty">
                          <input
                            className="inv-input inv-num"
                            type="number"
                            min="0"
                            step="any"
                            value={it.qty}
                            onChange={(e) => updateItem(idx, "qty", e.target.value)}
                            aria-label={`Item ${idx + 1} quantity`}
                            readOnly={preview}
                          />
                        </td>
                        <td className="inv-td inv-td-amt">
                          <div className="inv-amt-wrap">
                            <span className="inv-curr-prefix">{inv.currency === "USD" ? "$" : inv.currency}</span>
                            <input
                              className="inv-input inv-num inv-amount-input"
                              type="number"
                              min="0"
                              step="any"
                              value={it.amount}
                              onChange={(e) => updateItem(idx, "amount", e.target.value)}
                              aria-label={`Item ${idx + 1} amount`}
                              readOnly={preview}
                              placeholder="0"
                            />
                          </div>
                        </td>
                        {!preview && (
                          <td className="inv-td inv-td-act inv-no-print">
                            <button
                              type="button"
                              className="inv-remove"
                              onClick={() => removeItem(idx)}
                              aria-label={`Remove item ${idx + 1}`}
                              disabled={inv.items.length === 1}
                              title="Remove item"
                            >
                              ×
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="inv-summary">
                <div className="inv-words">
                  <div className="inv-words-label">Total in words</div>
                  <div className="inv-words-value">
                    {amountToWords(total, inv.currency)}
                  </div>
                </div>
                <div className="inv-total-box">
                  <span className="inv-total-label">Total</span>
                  <span className="inv-total-currency">{inv.currency}</span>
                  <span className="inv-total-amount">
                    {total.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </div>
              </div>

              <div className="inv-footer">
                <div className="inv-footer-left">
                  {inv.showGst && (
                    <div className="inv-lut">
                      <span className="inv-lut-label">LUT:</span>
                      <input
                        className="inv-input inv-ref"
                        value={inv.lut}
                        onChange={set("lut")}
                        aria-label="LUT number"
                        placeholder="Fill your LUT number"
                        readOnly={preview}
                      />
                    </div>
                  )}
                </div>
                <div className="inv-contact">
                  <input className="inv-input inv-contact-input" value={inv.phone} onChange={set("phone")} aria-label="Mobile number" placeholder="Mobile number" readOnly={preview} />
                  <input className="inv-input inv-contact-input inv-contact-email" value={inv.email} onChange={set("email")} aria-label="Email" placeholder="Email" readOnly={preview} />
                </div>
                <div className="inv-page">Page 1/1</div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <footer className="inv-page-footer">
        <div className="container inv-page-footer-inner">
          <p>© {currentYear} Futurex Insights LLC. All rights reserved.</p>
          <p>Founder &amp; CEO — Mandar Nirantar | Futurex Insights</p>
        </div>
      </footer>
    </>
  );
}
