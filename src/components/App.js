import AppBar from "@material-ui/core/AppBar";
import Button from "@material-ui/core/Button";
import {
  createMuiTheme,
  MuiThemeProvider,
  withStyles
} from "@material-ui/core/styles";

import Slider from "@material-ui/lab/Slider";
import * as d3 from "d3";
import React, { Component } from "react";
import "../style/App.css";
import { createSubgroups } from "../util/generateSubgroups";
import {
  METRICS,
  PRIMARY_COLOR,
  SECONDARY_COLOR,
} from "../util/globals";
import worker from "../workers/dataLoader.js";
import WebWorker from "../workers/WebWorker";
import ExpandedCard from "./ExpandedCard";
import FeatureDrawer from "./FeatureDrawer";
import GroupSuggestions from "./GroupSuggestions";
import MetricSelector from "./MetricSelector";
import StripPlot from "./StripPlot";
import Welcome from "./Welcome";
import ReactGA from 'react-ga';
import Tab from '@material-ui/core/Tab';
import Tabs from '@material-ui/core/Tabs';
import FairCompassTree from './FairCompassTree';
import "./styles/styles.css";

ReactGA.initialize('UA-50459890-3');
ReactGA.pageview(window.location.pathname + window.location.search);

const theme = createMuiTheme({
  palette: {
    primary: { main: PRIMARY_COLOR },
    secondary: { main: SECONDARY_COLOR }
  },
  overrides: {
    MuiSlider: {
      thumb: { backgroundColor: "#5b8dee" },
      track: { backgroundColor: "#5b8dee" }
    }
  }
});

const styles = {
  // ── AppBar ─────────────────────────────────────────────────
  appBar: { 
    zIndex: 1,
    backgroundColor: "#1a2238",
    boxShadow: "0 2px 12px rgba(0,0,0,0.4)",
  },

  // ── Top toolbar row ────────────────────────────────────────
  topToolbar: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    padding: "0 20px",
    minHeight: "56px",
    borderBottom: "1px solid rgba(255,255,255,0.07)",
  },

  // Logo / title area
  logoArea: {
    display: "flex",
    flexDirection: "column",
    marginRight: "auto",
  },
  appTitle: {
    fontSize: "25px",
    fontWeight: 800,
    color: "#ffffff",
    fontFamily: "Roboto, sans-serif",
    letterSpacing: "0.3px",
    lineHeight: 1.2,
  },
  appTitleAccent: {
    color: "#5b8dee",
  },
  appSubtitle: {
    fontSize: "15px",
    color: "#718096",
    fontFamily: "Roboto, sans-serif",
    letterSpacing: "0.5px",
    textTransform: "uppercase",
  },

  // Slider area
  sliderArea: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: "10px",
    marginRight: "20px",
  },
  sliderLabel: {
    color: "#a0aec0",
    fontSize: "20px",
    fontFamily: "Roboto, sans-serif",
    whiteSpace: "nowrap",
  },
  slider: {
    width: 120,
    padding: "20px 0",
  },

  // Buttons
  saveBtn: {
    backgroundColor: "#5b8dee",
    color: "#ffffff",
    fontSize: "15px",
    fontWeight: 600,
    fontFamily: "Roboto, sans-serif",
    borderRadius: "8px",
    padding: "6px 16px",
    marginRight: "8px",
    textTransform: "none",
    boxShadow: "none",
    "&:hover": {
      backgroundColor: "#4a7bdc",
    },
  },
  resetBtn: {
    backgroundColor: "rgba(255,255,255,0.08)",
    color: "#a0aec0",
    fontSize: "15px",
    fontWeight: 600,
    fontFamily: "Roboto, sans-serif",
    borderRadius: "8px",
    padding: "6px 16px",
    border: "1px solid rgba(255,255,255,0.12)",
    textTransform: "none",
    boxShadow: "none",
  },

  // ── Tab row ────────────────────────────────────────────────
  tabRow: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    padding: "0 20px",
    minHeight: "60px",
    backgroundColor: "#162032",
  },

  // ── Body layout ────────────────────────────────────────────
  shiftLeft: {
    marginLeft: "0px",
    display: "flex",
    flexDirection: "row",
    marginTop: "100px",
  },
  shiftRight: {
    marginLeft: 360,
    display: "flex",
    flexDirection: "row",
    marginTop: "100px",
  },
  content: {
    width: "75%",
    display: "flex",
    flexDirection: "column",
    marginLeft: 10,
  },
  plot: {
    width: "100%",
  },
};

class App extends Component {
  constructor(props) {
    super(props);
    document.title = "Loan Fairness Auditor";

    this.state = {
      data: [],
      dataDistrib: {},
      clusters: [],
      activeGroups: [],
      avgs: [],
      features: [],
      values: [],
      hovered: -1,
      clicked: -1,
      selectedMetrics: METRICS.slice(0, 3),
      minSize: 0,
      loading: 0,
      dataLoaded: false,
      clustersLoaded: false,
      activeTab: "tab1",
      openFeatureDrawer: true,
      savedGroups: [],
    };
    this.handleDrawer = this.handleDrawer.bind(this);
  }

  loadData = data => {
    this.setState({ loading: 1 });
    let loaderWorker = new WebWorker(worker);
    loaderWorker.addEventListener("message", r => {
      let out = r.data;
      this.setState({
        data: out.data,
        dataDistrib: out.distrib,
        avgs: [out.avgs],
        features: out.feats,
        values: out.vals,
        clusters: [],
        dataLoaded: true,
        clustersLoaded: true
      });
    });
    d3.csv(data).then(d => loaderWorker.postMessage(d));
  };

  createSubgroups = groups => {
    let subgroups = createSubgroups(
      this.state.data,
      groups,
      this.state.activeGroups.length,
      this.state.features,
      this.state.values
    );
    this.setState({
      activeGroups: this.state.activeGroups.concat(subgroups)
    });
  };

  deleteSavedGroups = groups => {
    let temp = this.state.savedGroups;
    var index = temp.indexOf(groups);
    if (index !== -1) temp.splice(index, 1);
    this.setState({ savedGroups: temp });
  };

  suggestedHover = clust => {
    d3.selectAll(".linehover").classed("linehover", false);
    const foundArr = this.state.activeGroups.filter(el => el.clusterid === clust.clusterid);
    if (foundArr.length === 0) {
      clust.id = this.state.activeGroups.length;
      this.setState({ activeGroups: this.state.activeGroups.concat(clust), hovered: clust.id }, () => {
        d3.selectAll("#linecluster" + clust.id).classed("linehover", true);
        d3.selectAll("#linecluster" + this.state.clicked).classed("lineclick", true);
      });
    } else {
      d3.selectAll("#linecluster" + foundArr[0].id).classed("linehover", true);
      this.setState({ hovered: foundArr[0].id }, () => {
        d3.selectAll("#linecluster" + this.state.clicked).classed("lineclick", true);
      });
    }
  };

  suggestedUnhover = clust => {
    d3.selectAll(".linehover").classed("linehover", false);
    let newActives = this.state.activeGroups.filter(e => e.id === this.state.clicked || e.id !== clust.id);
    this.setState({ activeGroups: newActives, hovered: -1 }, () => {
      d3.selectAll("#linecluster" + this.state.clicked).classed("lineclick", true);
    });
  };

  suggestedClick = clust => {
    d3.selectAll(".lineclick").classed("lineclick", false);
    const foundArr = this.state.activeGroups.filter(el => el.clusterid === clust.clusterid);
    if (foundArr.length === 0) {
      clust.id = this.state.activeGroups.length;
      this.setState({ activeGroups: this.state.activeGroups.concat(clust), clicked: clust.id }, () => {
        d3.selectAll("#linecluster" + clust.id).classed("lineclick", true);
      });
    } else {
      d3.selectAll("#linecluster" + foundArr[0].id).classed("lineclick", true);
      this.setState({ clicked: foundArr[0].id });
    }
  };

  barHover = id => {
    d3.selectAll(".linehover").classed("linehover", false);
    d3.selectAll("#linecluster" + id).classed("linehover", true);
    this.setState({ hovered: id });
  };

  barClick = id => {
    d3.selectAll(".lineclick").classed("lineclick", false);
    d3.selectAll("#linecluster" + id).classed("lineclick", true);
    this.setState({ clicked: id });
  };

  changeMinSize = (_, val) => {
    this.setState({ minSize: val });
  };

  resetGroups = () => {
    this.setState({ hovered: -1, clicked: -1, minSize: 0, activeGroups: [] });
  };

  saveActiveGroups = () => {
    let temp = this.state.savedGroups;
    temp.push(this.state.activeGroups[0].meta);
    this.setState({ savedGroups: temp });
  };

  handleMetricsChange = m => {
    this.setState({ selectedMetrics: m });
  };

  handleTab1 = () => this.setState({ activeTab: "tab1" });
  handleTab2 = () => this.setState({ activeTab: "tab2" });

  handleDrawer = () => {
    this.setState(state => ({ openFeatureDrawer: !state.openFeatureDrawer }));
  };

  render() {
    let classes = this.props.classes;

    if (!this.state.dataLoaded) {
      return <Welcome loadData={this.loadData} loading={this.state.loading} />;
    }

    return (
      <MuiThemeProvider theme={theme}>

        {/* ── AppBar ── */}
        <AppBar position="fixed" className={classes.appBar}>

          {/* Top row — logo + slider + buttons */}
          <div className={classes.topToolbar}>

            {/* Logo */}
            <div className={classes.logoArea}>
              <span className={classes.appTitle}>
                Loan{" "}
                <span className={classes.appTitleAccent}>Fairness</span>{" "}
                Auditor
              </span>
              <span className={classes.appSubtitle}>
                Bias Detection &amp; Mitigation System
              </span>
            </div>

            {/* Slider */}
            <div className={classes.sliderArea}>
              <span className={classes.sliderLabel}>
                Min Size: {this.state.minSize}
              </span>
              <Slider
                className={classes.slider}
                value={this.state.minSize}
                onChange={this.changeMinSize}
                step={1}
                min={0}
                max={
                  this.state.activeGroups.length === 0
                    ? 0
                    : d3.max(this.state.activeGroups, d => d.metrics.size)
                }
              />
            </div>

            {/* Save button */}
            <Button
              variant="contained"
              className={classes.saveBtn}
              onClick={this.saveActiveGroups}
            >
              Save Groups
            </Button>

            {/* Reset button */}
            <Button
              variant="outlined"
              className={classes.resetBtn}
              onClick={this.resetGroups}
            >
              Reset
            </Button>

          </div>

          {/* Tab row */}
          <div className={classes.tabRow}>
            <Tabs
              value={this.state.openFeatureDrawer}
              indicatorColor="secondary"
              style={{ minHeight: "44px" }}
            >
              <Tab
                value={true}
                label="Feature Drawer"
                onClick={this.handleDrawer}
                style={{
                  color: this.state.openFeatureDrawer ? "#5b8dee" : "#718096",
                  fontSize: "18px",
                  fontWeight: 600,
                  fontFamily: "Roboto, sans-serif",
                  textTransform: "none",
                  minHeight: "44px",
                  letterSpacing: "0.3px",
                }}
              />
            </Tabs>

            <Tabs
              value={this.state.activeTab}
              indicatorColor="secondary"
              style={{ minHeight: "44px" }}
            >
              <Tab
                value="tab1"
                label="Subgroup Exploration"
                onClick={this.handleTab1}
                style={{
                  color: this.state.activeTab === "tab1" ? "#5b8dee" : "#718096",
                  fontSize: "18px",
                  fontWeight: 600,
                  fontFamily: "Roboto, sans-serif",
                  textTransform: "none",
                  minHeight: "44px",
                  letterSpacing: "0.3px",
                }}
              />
              <Tab
                value="tab2"
                label="Fairness Compass"
                onClick={this.handleTab2}
                style={{
                  color: this.state.activeTab === "tab2" ? "#5b8dee" : "#718096",
                  fontSize: "18px",
                  fontWeight: 600,
                  fontFamily: "Roboto, sans-serif",
                  textTransform: "none",
                  minHeight: "44px",
                  letterSpacing: "0.3px",
                }}
              />
            </Tabs>
          </div>

        </AppBar>

        {/* ── Body ── */}
        <FeatureDrawer
          features={this.state.features}
          values={this.state.values}
          createSubgroups={this.createSubgroups}
          dataDistrib={this.state.dataDistrib}
          dataLoaded={this.state.dataLoaded}
          hovered={this.state.hovered}
          clicked={this.state.clicked}
          activeGroups={this.state.activeGroups}
          openFeatureDrawer={this.state.openFeatureDrawer}
          savedGroups={this.state.savedGroups}
          deleteSavedGroups={this.deleteSavedGroups}
        />

        {this.state.activeTab === "tab1" && (
          <div className={this.state.openFeatureDrawer ? classes.shiftRight : classes.shiftLeft}>
            <div className={classes.content}>
              <MetricSelector
                onMetricChange={this.handleMetricsChange}
                suggestions={METRICS}
                selectedMetrics={this.state.selectedMetrics}
              />
              <div className={classes.plot}>
                <StripPlot
                  activeGroups={this.state.activeGroups}
                  avgs={this.state.avgs}
                  barHover={this.barHover}
                  barClick={this.barClick}
                  minSize={this.state.minSize}
                  selectedMetrics={this.state.selectedMetrics}
                />
              </div>
              <GroupSuggestions
                clusters={this.state.clusters}
                minSize={this.state.minSize}
                suggestedHover={this.suggestedHover}
                suggestedUnhover={this.suggestedUnhover}
                suggestedClick={this.suggestedClick}
                clustersLoaded={this.state.clustersLoaded}
                features={this.state.features}
                values={this.state.values}
                clicked={this.state.clicked}
                activeGroups={this.state.activeGroups}
              />
            </div>
            <ExpandedCard
              hovered={this.state.hovered}
              clicked={this.state.clicked}
              activeGroups={this.state.activeGroups}
              selectedMetrics={this.state.selectedMetrics}
              clusters={this.state.clusters}
            />
          </div>
        )}

        {this.state.activeTab === "tab2" && (
          <div className={this.state.openFeatureDrawer ? classes.shiftRight : classes.shiftLeft}>
            <FairCompassTree
              activeGroups={this.state.activeGroups}
              openFeatureDrawer={this.state.openFeatureDrawer}
            />
          </div>
        )}

      </MuiThemeProvider>
    );
  }
}

export default withStyles(styles)(App);