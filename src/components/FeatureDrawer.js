/* eslint-disable */
import Button from "@material-ui/core/Button";
import Checkbox from "@material-ui/core/Checkbox";
import Collapse from "@material-ui/core/Collapse";
import Divider from "@material-ui/core/Divider";
import Drawer from "@material-ui/core/Drawer";
import List from "@material-ui/core/List";
import ListItem from "@material-ui/core/ListItem";
import ListItemSecondaryAction from "@material-ui/core/ListItemSecondaryAction";
import ListItemText from "@material-ui/core/ListItemText";
import { withStyles } from "@material-ui/core/styles";
import Tooltip from "@material-ui/core/Tooltip";
import IconButton from "@material-ui/core/IconButton";
import { ArrowBack } from "@material-ui/icons";
import * as d3 from "d3";
import React, { Component } from "react";
import Histogram from "./Histogram";

const styles = {
  // ── Drawer container ──────────────────────────────────────
  drawer: {
    width: "20%",
    flexShrink: 0,
    marginTop: 100,
    maxWidth: 360,
  },
  drawerPaper: {
    width: "20%",
    maxWidth: 360,
    marginTop: 100,
    backgroundColor: "#e3e6ec",
    borderRight: "1px solid rgba(255,255,255,0.07)",
    overflowX: "hidden",
    overflowY: "auto",
  },
  // ── Top button row ─────────────────────────────────────────
  btnRow: {
    display: "flex",
    flexDirection: "row",
    gap: "8px",
    padding: "14px 12px 10px 12px",
    backgroundColor: "#162032",
    borderBottom: "1px solid rgba(255,255,255,0.07)",
  },
  generateBtn: {
    flex: 1,
    backgroundColor: "#5b8dee",
    color: "#ffffff",
    fontSize: "14px",
    fontWeight: 700,
    fontFamily: "Roboto, sans-serif",
    borderRadius: "8px",
    padding: "8px 6px",
    textTransform: "none",
    boxShadow: "0 2px 8px rgba(91,141,238,0.35)",
    letterSpacing: "0.3px",
    "&:hover": {
      backgroundColor: "#4a7bdc",
    },
  },
  savedBtn: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.07)",
    color: "#a0aec0",
    fontSize: "14px",
    fontWeight: 600,
    fontFamily: "Roboto, sans-serif",
    borderRadius: "8px",
    padding: "8px 6px",
    textTransform: "none",
    border: "1px solid rgba(255,255,255,0.1)",
    letterSpacing: "0.3px",
  },

  // ── Section header label ───────────────────────────────────
  sectionHeader: {
    padding: "10px 14px 4px 14px",
    backgroundColor: "#1a2238",
  },
  sectionHeaderText: {
    color: "#4a5568",
    fontSize: "13px",
    fontFamily: "Roboto, sans-serif",
    textTransform: "uppercase",
    letterSpacing: "1px",
    fontWeight: 600,
  },

  // ── Each feature row ───────────────────────────────────────
  featureRow: {
    padding: "10px 12px 14px 14px",
    display: "flex",
    flexDirection: "column",
    backgroundColor: "#1a2238",
    cursor: "pointer",
    "&:hover": {
      backgroundColor: "#1e2d45",
    },
  },
  featureTopRow: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "4px",
  },
  featureName: {
    color: "#e2e8f0",
    fontSize: "13px",
    fontWeight: 600,
    fontFamily: "Roboto, sans-serif",
    textTransform: "capitalize",
    letterSpacing: "0.2px",
  },
  checkbox: {
    color: "#5b8dee",
    padding: "2px",
  },
  histogramWrap: {
    marginTop: "2px",
    opacity: 0.75,
  },
  divider: {
    backgroundColor: "rgba(255,255,255,0.06)",
  },

  // ── Subvalue items ─────────────────────────────────────────
  subItem: {
    padding: "4px 12px 4px 20px",
    backgroundColor: "#162032",
  },
  subItemText: {
    color: "#a0aec0",
    fontSize: "12px",
    fontFamily: "Roboto, sans-serif",
  },

  // ── Saved groups mode ──────────────────────────────────────
  savedHeader: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    padding: "10px 12px",
    backgroundColor: "#162032",
    borderBottom: "1px solid rgba(255,255,255,0.07)",
  },
  savedHeaderText: {
    color: "#e2e8f0",
    fontSize: "13px",
    fontWeight: 600,
    fontFamily: "Roboto, sans-serif",
  },
  savedGroupCard: {
    margin: "8px 12px",
    backgroundColor: "#1e2d45",
    borderRadius: "8px",
    border: "1px solid rgba(255,255,255,0.07)",
    padding: "10px 12px",
    cursor: "pointer",
    position: "relative",
  },
  savedGroupKey: {
    color: "#5b8dee",
    fontSize: "11px",
    fontWeight: 600,
    fontFamily: "Roboto, sans-serif",
    textTransform: "capitalize",
  },
  savedGroupVal: {
    color: "#a0aec0",
    fontSize: "11px",
    fontFamily: "Roboto, sans-serif",
  },
  deleteX: {
    position: "absolute",
    top: "8px",
    right: "10px",
    color: "#718096",
    fontSize: "16px",
    cursor: "pointer",
    fontFamily: "Roboto, sans-serif",
    lineHeight: 1,
  },

  // Loading state
  loading: {
    color: "#718096",
    fontSize: "13px",
    fontFamily: "Roboto, sans-serif",
    padding: "20px",
  },
};

class FeatureDrawer extends Component {
  constructor(props) {
    super(props);

    let sub = {};
    let max_ys = [];

    props.features.forEach((feat_name, feat_i) => {
      sub[feat_i] = new Set();
      let maxy = d3.max(props.dataDistrib[feat_i], (d) => d[1]);
      max_ys.push(maxy);
    });

    this.state = {
      checked: new Set(),
      opened: new Set(),
      subchecked: sub,
      features: props.features,
      max_ys: max_ys,
      open: this.props.openFeatureDrawer,
      restoreMode: false,
    };
  }

  shouldComponentUpdate(nextProps, nextState) {
    if (
      (this.props.features.length === 0 && nextProps.features.length > 0) ||
      this.props.clicked !== nextProps.clicked ||
      this.props.hovered !== nextProps.hovered ||
      this.compareState(this.state, nextState) ||
      this.props.openFeatureDrawer !== this.open
    ) {
      return true;
    }
    return false;
  }

  compareState = (oldState, newState) => {
    if (
      oldState.opened.size !== newState.opened.size ||
      oldState.checked.size !== newState.checked.size
    ) {
      return true;
    }
    let out = false;
    Object.keys(oldState.subchecked).forEach((k) => {
      if (newState.subchecked[k].size !== oldState.subchecked[k].size) {
        out = true;
      }
    });
    return out;
  };

  handleToggle = (value) => () => {
    const { checked } = this.state;
    let newChecked = new Set(checked);
    if (newChecked.has(value)) newChecked.delete(value);
    else newChecked.add(value);
    this.setState({ checked: newChecked });
  };

  handleSubToggle = (feat_i, item_i) => () => {
    const { subchecked, checked } = this.state;
    let subnew = {};
    Object.keys(subchecked).forEach((k) => {
      subnew[k] = new Set(subchecked[k]);
    });
    let n = new Set(checked);
    if (subnew[feat_i].has(item_i)) subnew[feat_i].delete(item_i);
    else subnew[feat_i].add(item_i);
    n.delete(feat_i);
    this.setState({ subchecked: subnew, checked: n });
  };

  handleClick = (feat_i) => () => {
    const { opened } = this.state;
    let newOpened = new Set(opened);
    if (newOpened.has(feat_i)) newOpened.delete(feat_i);
    else newOpened.add(feat_i);
    this.setState({ opened: newOpened });
  };

  handleHover = (i, j) => {
    d3.select("#rect-" + i + "-" + j)
      .style("fill", "#5b8dee")
      .style("opacity", 1);
  };

  handleUnhover = (i, j) => {
    d3.select("#rect-" + i + "-" + j)
      .style("fill", "#718096")
      .style("opacity", 0.8);
  };

  handleClickSubgroup = () => {
    let groups = {};
    let sub = {};
    this.props.features.forEach((feat_name, feat_i) => {
      if (
        this.state.checked.has(feat_i) ||
        this.state.subchecked[feat_i].size > 0
      ) {
        let val_arr = [];
        this.state.subchecked[feat_i].forEach((valIndex) => {
          val_arr.push(this.props.values[feat_i][valIndex]);
        });
        groups[feat_name] = val_arr;
      }
      sub[feat_i] = new Set();
    });
    this.props.createSubgroups(groups);
    this.setState({ checked: new Set(), subchecked: sub });
  };

  restore = (index) => () => {
    this.props.createSubgroups(this.props.savedGroups[index]);
  };

  handleDeleteSavedGroup = (index) => () => {
    this.props.deleteSavedGroups(this.props.savedGroups[index]);
  };

  render() {
    const { classes } = this.props;
    const collator = new Intl.Collator(undefined, {
      numeric: true,
      sensitivity: "base",
    });

    if (this.props.features.length === 0) {
      return (
        <div className={classes.drawer}>
          <span className={classes.loading}>Loading features...</span>
        </div>
      );
    }

    return (
      <Drawer
        className={classes.drawer}
        classes={{ paper: classes.drawerPaper }}
        variant="persistent"
        anchor="left"
        open={this.props.openFeatureDrawer}
      >
        <List disablePadding>
          {/* ── Normal mode ── */}
          {!this.state.restoreMode && (
            <div>
              {/* Button row */}
              <div className={classes.btnRow}>
                <Tooltip
                  title="Generate subgroups from selected features"
                  placement="bottom"
                >
                  <Button
                    className={classes.generateBtn}
                    variant="contained"
                    onClick={this.handleClickSubgroup}
                  >
                    Generate Subgroups
                  </Button>
                </Tooltip>
                <Tooltip
                  title="View and restore saved subgroups"
                  placement="bottom"
                >
                  <Button
                    className={classes.savedBtn}
                    variant="outlined"
                    onClick={() => this.setState({ restoreMode: true })}
                  >
                    Saved Subgroups
                  </Button>
                </Tooltip>
              </div>

              {/* Section label */}
              <div className={classes.sectionHeader}>
                <span className={classes.sectionHeaderText}>
                  Select Features to Analyse
                </span>
              </div>

              {/* Feature list */}
              {this.props.features
                .filter(
                  (feat_name) => feat_name !== "out" && feat_name !== "class",
                )
                .map((feat_name, feat_i) => (
                  <div key={`section-${feat_i}`}>
                    <div
                      className={classes.featureRow}
                      onClick={this.handleClick(feat_i)}
                    >
                      <div className={classes.featureTopRow}>
                        <span className={classes.featureName}>{feat_name}</span>
                        <Checkbox
                          className={classes.checkbox}
                          onChange={this.handleToggle(feat_i)}
                          checked={this.state.checked.has(feat_i)}
                          disabled={this.state.subchecked[feat_i].size > 0}
                          style={{
                            color: this.state.checked.has(feat_i)
                              ? "#5b8dee"
                              : "#4a5568",
                          }}
                          onClick={(e) => e.stopPropagation()}
                        />
                      </div>
                      <div className={classes.histogramWrap}>
                        <Histogram
                          featName={feat_name}
                          dataDistrib={this.props.dataDistrib}
                          featIndex={feat_i}
                          type="global"
                          maxy={this.state.max_ys[feat_i]}
                        />
                        <Histogram
                          featName={feat_name}
                          featIndex={feat_i}
                          clicked={this.props.clicked}
                          hovered={this.props.hovered}
                          activeGroups={this.props.activeGroups}
                          type="click"
                          maxy={this.state.max_ys[feat_i]}
                        />
                        <Histogram
                          featName={feat_name}
                          featIndex={feat_i}
                          clicked={this.props.clicked}
                          hovered={this.props.hovered}
                          activeGroups={this.props.activeGroups}
                          type="hover"
                          maxy={this.state.max_ys[feat_i]}
                        />
                      </div>
                    </div>

                    {/* Expanded sub-values */}
                    <Collapse
                      in={this.state.opened.has(feat_i)}
                      timeout="auto"
                      unmountOnExit
                    >
                      {this.props.values[feat_i]
                        .sort(collator.compare)
                        .map((value, value_i) => (
                          <ListItem
                            key={`item-${feat_i}-${value_i}`}
                            button
                            className={classes.subItem}
                            onMouseOver={() =>
                              this.handleHover(feat_i, value_i)
                            }
                            onMouseOut={() =>
                              this.handleUnhover(feat_i, value_i)
                            }
                          >
                            <ListItemText
                              primary={value}
                              primaryTypographyProps={{
                                style: {
                                  color: "#a0aec0",
                                  fontSize: "12px",
                                  fontFamily: "Roboto, sans-serif",
                                },
                              }}
                            />
                            <ListItemSecondaryAction>
                              <Checkbox
                                onChange={this.handleSubToggle(feat_i, value_i)}
                                checked={this.state.subchecked[feat_i].has(
                                  value_i,
                                )}
                                style={{ color: "#5b8dee", padding: "4px" }}
                              />
                            </ListItemSecondaryAction>
                          </ListItem>
                        ))}
                    </Collapse>

                    <Divider className={classes.divider} />
                  </div>
                ))}
                <div style={{ height: "100px" }} />

            </div>
          )}

          {/* ── Saved groups mode ── */}
          {this.state.restoreMode && (
            <div>
              <div className={classes.savedHeader}>
                <IconButton
                  onClick={() => this.setState({ restoreMode: false })}
                  style={{
                    color: "#5b8dee",
                    padding: "4px",
                    marginRight: "8px",
                  }}
                >
                  <ArrowBack style={{ fontSize: "18px" }} />
                </IconButton>
                <span className={classes.savedHeaderText}>Saved Groups</span>
              </div>

              {this.props.savedGroups.length === 0 && (
                <div style={{ padding: "20px 14px" }}>
                  <span
                    style={{
                      color: "#4a5568",
                      fontSize: "12px",
                      fontFamily: "Roboto",
                    }}
                  >
                    No saved groups yet.
                  </span>
                </div>
              )}

              {this.props.savedGroups.map((meta, index) => (
                <div
                  key={`saved-${index}`}
                  className={classes.savedGroupCard}
                  onClick={this.restore(index)}
                >
                  <span
                    className={classes.deleteX}
                    onClick={(e) => {
                      e.stopPropagation();
                      this.handleDeleteSavedGroup(index)();
                    }}
                  >
                    &times;
                  </span>
                  {Object.keys(meta).map((f) => (
                    <div key={f} style={{ marginBottom: "4px" }}>
                      <span className={classes.savedGroupKey}>{f}: </span>
                      <span className={classes.savedGroupVal}>
                        {meta[f].join(", ")}
                      </span>
                    </div>
                  ))}
                </div>
              ))}
              <div style={{ height: "60px" }} />
            </div>
          )}
        </List>
      </Drawer>
    );
  }
}

export default withStyles(styles)(FeatureDrawer);
