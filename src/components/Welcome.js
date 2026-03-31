/* eslint-disable */
import React, { Component } from "react";
import CircularProgress from "@material-ui/core/CircularProgress";
import { withStyles } from "@material-ui/core/styles";
import loanData from "../data/loan_processed.csv";

const styles = {
  page: {
    minWidth: "100%",
    minHeight: "calc(100% + 22px)",
    marginTop: -22,
    backgroundColor: "#1a2238",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "0 20px",
  },

  // ── Title ──────────────────────────────────────────
  title: {
    color: "#ffffff",
    fontSize: "54px",
    fontWeight: 800,
    fontFamily: "Roboto, sans-serif",
    textAlign: "center",
    marginBottom: "14px",
    lineHeight: 1.15,
  },
  titleAccent: {
    color: "#5b8dee",
  },

  // ── Subtitle ───────────────────────────────────────
  subtitle: {
    color: "#a0aec0",
    fontSize: "17px",
    fontFamily: "Roboto, sans-serif",
    textAlign: "center",
    marginBottom: "40px",
    maxWidth: "560px",
    lineHeight: 1.7,
  },

  // ── Stats row ─────────────────────────────────────
  statsRow: {
    display: "flex",
    flexDirection: "row",
    gap: "14px",
    marginBottom: "44px",
    flexWrap: "wrap",
    justifyContent: "center",
  },
  statPill: {
    backgroundColor: "rgba(91,141,238,0.12)",
    border: "1px solid rgba(91,141,238,0.28)",
    borderRadius: "10px",
    padding: "14px 22px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    minWidth: "130px",
  },
  statValue: {
    color: "#5b8dee",
    fontSize: "22px",
    fontWeight: 700,
    fontFamily: "Roboto, sans-serif",
  },
  statLabel: {
    color: "#718096",
    fontSize: "11px",
    fontFamily: "Roboto, sans-serif",
    textTransform: "uppercase",
    letterSpacing: "0.8px",
    marginTop: "3px",
  },

  // ── Card ──────────────────────────────────────────
  card: {
    width: "100%",
    maxWidth: "700px",
    borderRadius: "16px",
    overflow: "hidden",
    boxShadow: "0 24px 64px rgba(0,0,0,0.45)",
    border: "1px solid rgba(255,255,255,0.07)",
  },

  // Card top coloured header bar
  cardTopBar: {
    background: "linear-gradient(135deg, #3a7bd5 0%, #5b8dee 100%)",
    padding: "18px 28px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardTopTitle: {
    color: "#ffffff",
    fontSize: "15px",
    fontWeight: 700,
    fontFamily: "Roboto, sans-serif",
    letterSpacing: "0.4px",
  },
  cardTopTag: {
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: "20px",
    padding: "4px 12px",
    color: "#ffffff",
    fontSize: "11px",
    fontFamily: "Roboto, sans-serif",
    fontWeight: 600,
    letterSpacing: "0.5px",
  },

  // Card body — dark matching background
  cardBody: {
    backgroundColor: "#1e2d45",
    padding: "28px",
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: "20px",
  },

  // Left info block
  infoBlock: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },
  datasetName: {
    color: "#ffffff",
    fontSize: "18px",
    fontWeight: 700,
    fontFamily: "Roboto, sans-serif",
  },

  // Three small detail chips
  detailRow: {
    display: "flex",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: "8px",
  },
  chip: {
    backgroundColor: "rgba(255,255,255,0.07)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "6px",
    padding: "5px 12px",
    color: "#a0aec0",
    fontSize: "12px",
    fontFamily: "Roboto, sans-serif",
  },
  chipHighlight: {
    backgroundColor: "rgba(91,141,238,0.15)",
    border: "1px solid rgba(91,141,238,0.3)",
    borderRadius: "6px",
    padding: "5px 12px",
    color: "#5b8dee",
    fontSize: "12px",
    fontFamily: "Roboto, sans-serif",
    fontWeight: 600,
  },

  // Goal text
  goalText: {
    color: "#718096",
    fontSize: "13px",
    fontFamily: "Roboto, sans-serif",
  },

  // ── Open button ───────────────────────────────────
  openBtn: {
    backgroundColor: "#5b8dee",
    color: "#ffffff",
    border: "none",
    borderRadius: "10px",
    padding: "14px 28px",
    fontSize: "14px",
    fontWeight: 700,
    fontFamily: "Roboto, sans-serif",
    cursor: "pointer",
    letterSpacing: "0.5px",
    whiteSpace: "nowrap",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    boxShadow: "0 4px 16px rgba(91,141,238,0.4)",
  },

  // Card bottom strip
  cardFooter: {
    backgroundColor: "#172133",
    padding: "12px 28px",
    display: "flex",
    flexDirection: "row",
    gap: "24px",
    alignItems: "center",
  },
  footerItem: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: "6px",
  },
  footerDot: {
    width: "7px",
    height: "7px",
    borderRadius: "50%",
    backgroundColor: "#38a169",
  },
  footerDotOrange: {
    width: "7px",
    height: "7px",
    borderRadius: "50%",
    backgroundColor: "#ed8936",
  },
  footerText: {
    color: "#718096",
    fontSize: "12px",
    fontFamily: "Roboto, sans-serif",
  },
};

class Welcome extends Component {
  render() {
    const { classes, loading } = this.props;

    return (
      <div className={classes.page}>

        {/* Title */}
        <div className={classes.title}>
          Loan{" "}
          <span className={classes.titleAccent}>Fairness</span>{" "}
          Auditor
        </div>

        {/* Subtitle */}
        <div className={classes.subtitle}>
          A human-in-the-loop visual analytics system to detect,
          analyze, and mitigate bias in loan approval ML models
          using the FairCompass framework.
        </div>

        {/* Stats row */}
        <div className={classes.statsRow}>
          {[
            { value: "45,222", label: "Applicants" },
            { value: "84.2%",  label: "Model Accuracy" },
            { value: "18.8%",  label: "Bias Gap Found" },
            { value: "11.9%",  label: "After Mitigation" },
          ].map((s) => (
            <div className={classes.statPill} key={s.label}>
              <span className={classes.statValue}>{s.value}</span>
              <span className={classes.statLabel}>{s.label}</span>
            </div>
          ))}
        </div>

        {/* Dataset card */}
        <div className={classes.card}>

          {/* Blue top bar */}
          <div className={classes.cardTopBar}>
            <span className={classes.cardTopTitle}>
              Loan Approval Dataset
            </span>
            <span className={classes.cardTopTag}>
              UCI Adult Income
            </span>
          </div>

          {/* Dark body */}
          <div className={classes.cardBody}>

            {/* Info left */}
            <div className={classes.infoBlock}>
              <div className={classes.datasetName}>
                UCI Adult Income Dataset — 1994 US Census
              </div>
              <div className={classes.detailRow}>
                <span className={classes.chipHighlight}>45,222 Records</span>
                <span className={classes.chip}>14 Features</span>
                <span className={classes.chip}>Binary Classification</span>
                <span className={classes.chip}>Loan Approved / Declined</span>
              </div>
              <div className={classes.goalText}>
                Goal: Predict loan approval and detect gender &amp; racial bias
                across applicant subgroups using Conditional Statistical Parity.
              </div>
            </div>

            {/* Open button */}
            <button
              className={classes.openBtn}
              onClick={() => this.props.loadData(loanData)}
            >
              {loading ? <CircularProgress size={18} style={{ color: "#fff" }} /> : "▶ "}
              Open
            </button>

          </div>

          {/* Bottom status strip */}
          <div className={classes.cardFooter}>
            <div className={classes.footerItem}>
              <div className={classes.footerDot} />
              <span className={classes.footerText}>
                Bias detected: Female 10.0% vs Male 28.9%
              </span>
            </div>
            <div className={classes.footerItem}>
              <div className={classes.footerDotOrange} />
              <span className={classes.footerText}>
                After mitigation: Gap reduced to 11.9%
              </span>
            </div>
          </div>

        </div>
      </div>
    );
  }
}

export default withStyles(styles)(Welcome);