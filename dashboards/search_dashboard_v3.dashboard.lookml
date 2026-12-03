# =============================================================================
# Search Dashboard v3 — the copy the requested updates are built on.
#
# v2 stays exactly as it was deployed, so the two can be opened side by side
# and any change here can be seen against what it replaced. Nothing else is
# duplicated: both read the same views, measures and manifest constants, so
# a change to the model reaches both dashboards.
# =============================================================================

---
# =============================================================================
# Search Dashboard v2 — DEPT Paid Search Reporting Suite
#
# Port of the v1.5 interactive prototype
# (paid-search-reporting-suite-v1.5-prototype.html): three pages, the same
# questions in the same order, the same view controls on the same tiles, and
# the same click-to-drill behaviour.
#
#   Performance Overview   What is recent Paid Search performance, and what
#                          changed?  Snapshot, trend, portfolio, coverage.
#   Performance Pacing     Is performance increasing, decreasing or holding
#                          across meaningful comparison windows?
#   Campaign Deep Dive     What is driving the campaign result?  Structure and
#                          queries, coverage, then where and how it converts.
#
# Three things carry the port. They are worth knowing before editing a tile.
#
# 1. TWO KINDS OF TILE. A tile either trends one period or compares two.
#
#    Trending tiles listen "Date Range" into `date_date`. That becomes an
#    ordinary WHERE clause and they use the `plain_*` measures.
#
#    Comparing tiles listen "Date Range" into `scorecard_date_range`, the
#    TEMPLATED filter, and carry `in_cmp_scope: "Yes"`. A field filter would
#    delete the prior window's rows before the comparison could be computed;
#    the templated filter injects the dates only where the metric layer asks
#    for them, and `in_cmp_scope` prunes the scan back to the two windows.
#    These tiles use the `cmp_*`-backed measures: kpi_N, flex_metric, win_*.
#
#    Mixing the two on one tile is the one way to get wrong numbers here: a
#    comparing tile with a plain measure sums all of history, and a comparing
#    tile without `in_cmp_scope` scans the whole table.
#
# 2. ONE PARAMETER, MANY TILES. A LookML parameter resolves per tile query, so
#    several dashboard filters can point at the same parameter and each tile
#    still picks its own value. That is how the prototype's per-tile "View
#    controls" strips are reproduced without a measure per tile: "Portfolio
#    Measure", "Ad Group Measure", "Device Measure" and the rest all write
#    into `flex_metric_selector`, each from its own tile.
#
# 3. PINNED GRAIN. The source table stacks three grains in one table
#    (Granularity = AdGroup / Keyword / Search Term). Every tile pins
#    exactly one. Without the pin the same spend is counted three times.
#      AdGroup     — snapshot, trend, portfolio, coverage, pacing, ad groups,
#                    device, brand, conversion type
#      Keyword     — keyword and match type
#      Search Term — search terms and query intent
#
# Differences from the prototype, forced by the data source: the Country
# filter is replaced by Brand / Non-Brand, and there are no tiles for auction
# insights, landing pages, audiences, ad creative or quality score — the table
# has no columns for them. The last Deep Dive layer carries brand split and
# conversion type in their place.
# =============================================================================

- dashboard: search_dashboard_v3
  title: "Stokke · Search Dashboard V3 (Updates)"
  layout: newspaper
  preferred_viewer: dashboards-next
  crossfilter_enabled: true
  # Run on load and on every filter change, so picking a metric set or a
  # grain redraws the tiles without a trip to the Update button.
  auto_run: true
  refresh: 12 hours
  filters_location_top: true

  tabs:
  - name: Performance_Overview
    label: Performance Overview
  - name: Performance_Pacing
    label: Performance Pacing
  - name: Campaign_Deep_Dive
    label: Campaign Deep Dive

  # ===========================================================================
  # Filter bar — the prototype's sticky pill row
  # ===========================================================================
  filters:
  # Order matters twice over. It is the order the bar draws them in, and it is
  # the order of the cascade: each filter below narrows its options to what the
  # filters above it have already selected.
  #
  # Only Client, Date Range, Account and Comparison Window are inline; the rest
  # sit behind "More". And a filter only appears on a tab when some tile on that
  # tab listens to it, so Date Range shows on Overview and Deep Dive while
  # Comparison Window takes its place on Pacing, whose tiles ignore Date Range.

  - name: Client
    title: "Client"
    default_value: 'Stokke'
    type: field_filter
    # Opening on one client rather than on all of them: with the filter empty
    # every tile reads the whole table, and one client's numbers are summed
    # with the rest without saying so.
    allow_multiple_values: true
    required: false
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.client
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Date Range
    title: "Date Range"
    type: field_filter
    default_value: 28 days ago for 28 days
    allow_multiple_values: true
    required: false
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.date_date
    ui_config:
      display: inline

  - name: Comparison Window
    title: "Comparison Window"
    type: field_filter
    default_value: r28
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.comparison_window
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Account
    title: "Account"
    type: field_filter
    default_value: ''
    allow_multiple_values: true
    required: false
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: [Client]
    field: stokke_pacing_looker_dtable.account
    ui_config:
      display: inline

  # ------------------------------------------------------------ behind "More"

  - name: Compare
    title: "Compare"
    type: field_filter
    default_value: prev
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.comparison_mode
    ui_config:
      type: dropdown_menu
      display: overflow

  - name: Campaign Type
    title: "Campaign Type"
    type: field_filter
    default_value: ''
    allow_multiple_values: true
    required: false
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: [Client, Account]
    field: stokke_pacing_looker_dtable.channel
    ui_config:
      display: overflow

  - name: Brand
    title: "Brand / Non-Brand"
    type: field_filter
    default_value: ''
    allow_multiple_values: true
    required: false
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: [Client, Account]
    field: stokke_pacing_looker_dtable.brand_non_brand
    ui_config:
      display: overflow

  - name: Campaign
    title: "Campaign"
    type: field_filter
    default_value: ''
    allow_multiple_values: true
    required: false
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: [Client, Account, Campaign Type, Brand]
    field: stokke_pacing_looker_dtable.campaign
    ui_config:
      display: overflow

  - name: Ad Group
    title: "Ad Group"
    type: field_filter
    default_value: ''
    allow_multiple_values: true
    required: false
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: [Client, Account, Campaign Type, Brand, Campaign]
    field: stokke_pacing_looker_dtable.ad_group
    ui_config:
      display: overflow

  - name: Device
    title: "Device"
    type: field_filter
    default_value: ''
    allow_multiple_values: true
    required: false
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.device_label
    ui_config:
      type: button_group
      display: overflow

  - name: Selected Conversion
    title: "Selected Conversion"
    type: field_filter
    default_value: ''
    allow_multiple_values: true
    required: false
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: [Client, Account]
    field: stokke_pacing_looker_dtable.conversion_type_filter
    ui_config:
      type: dropdown_menu
      display: overflow

  - name: Publisher
    title: "Publisher"
    type: field_filter
    default_value: ''
    allow_multiple_values: true
    required: false
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: [Client]
    field: stokke_pacing_looker_dtable.publisher
    ui_config:
      display: overflow

  # --------------------------------------------------------------- view controls
  # Performance Overview

  # An empty title fell back to the filter's own name, so the control read
  # "Metric Set" twice over — once here and again in the heading above it.
  # This says what to do with it instead.
  - name: Metric Set
    title: "Metric Set"
    type: field_filter
    default_value: core
    allow_multiple_values: false
    required: false
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.metric_set_selector
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Trend Metric
    title: "Trend Metric"
    type: field_filter
    default_value: conversions
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.trend_metric_selector
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Trend Paired With
    title: "Trend Paired With"
    type: field_filter
    default_value: cpa
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.trend_paired_selector
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Trend Grain
    title: "Trend Grain"
    type: field_filter
    default_value: day
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.date_granularity
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Portfolio Compare By
    title: "Compare By"
    type: field_filter
    default_value: campaign
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.dim_adgroup_selector
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Portfolio Measure
    title: "Portfolio Measure"
    type: field_filter
    default_value: spend
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.flex_metric_selector
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Coverage Compare By
    title: "Coverage Compare By"
    type: field_filter
    default_value: campaign
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.dim_coverage_selector
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Coverage Metric
    title: "Coverage Metric"
    type: field_filter
    default_value: impressionshare
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.coverage_metric_selector
    ui_config:
      type: dropdown_menu
      display: inline

  # Performance Pacing

  - name: Cumulative Metric
    title: "Cumulative Metric"
    type: field_filter
    default_value: conversions
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.cumulative_metric_selector
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Efficiency Metric
    title: "Efficiency Metric"
    type: field_filter
    default_value: cpa
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.plain_paired_metric_selector
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Change Breakdown
    title: "Breakdown"
    type: field_filter
    default_value: campaign
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.dim_adgroup_selector
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Change Measure
    title: "Change Measure"
    type: field_filter
    default_value: conversions
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.flex_metric_selector
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Longer Run Grain
    title: "Longer-Run Grain"
    type: field_filter
    default_value: week
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.longrun_grain_v3
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Longer Run Metric
    title: "Longer-Run Metric"
    type: field_filter
    default_value: conversions
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.plain_metric_selector
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Longer Run Paired With
    title: "Longer-Run Paired With"
    type: field_filter
    default_value: cpa
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.longrun_paired_metric_selector
    ui_config:
      type: dropdown_menu
      display: inline

  # Campaign Deep Dive

  - name: Deep Trend Metric
    title: "Deep Trend Metric"
    type: field_filter
    default_value: clicks
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.trend_metric_selector
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Deep Trend Paired With
    title: "Deep Trend Paired With"
    type: field_filter
    default_value: convrate
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.trend_paired_selector
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Deep Trend Grain
    title: "Deep Trend Grain"
    type: field_filter
    default_value: day
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.date_granularity
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Ad Group Measure
    title: "Ad Group Measure"
    type: field_filter
    default_value: spend
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.flex_metric_selector
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Keyword View By
    title: "Keyword View By"
    type: field_filter
    default_value: keyword
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.dim_keyword_selector
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Keyword Measure
    title: "Keyword Measure"
    type: field_filter
    default_value: spend
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.flex_basic_metric_selector
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Term View By
    title: "Term View By"
    type: field_filter
    default_value: searchterm
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.dim_term_selector
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Term Measure
    title: "Term Measure"
    type: field_filter
    default_value: spend
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.flex_basic_metric_selector
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Intent Measure
    title: "Intent Measure"
    type: field_filter
    default_value: spend
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.flex_basic_metric_selector
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Match Type Measure
    title: "Match Type Measure"
    type: field_filter
    default_value: cpa
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.flex_basic_metric_selector
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Deep Coverage Highlight
    title: "Highlight"
    type: field_filter
    default_value: impressionshare
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.coverage_metric_selector
    ui_config:
      type: dropdown_menu
      display: inline


  - name: Device Measure
    title: "Device Measure"
    type: field_filter
    default_value: cpa
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.flex_metric_selector
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Brand Measure
    title: "Brand Measure"
    type: field_filter
    default_value: spend
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.flex_metric_selector
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Conversion Type Measure
    title: "Conversion Type Measure"
    type: field_filter
    default_value: conversions
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.conversion_type_metric_selector
    ui_config:
      type: dropdown_menu
      display: inline

  # ===========================================================================
  # Elements
  # ===========================================================================
  - name: Match Type
    title: "Match Type"
    type: field_filter
    default_value: ''
    allow_multiple_values: true
    required: false
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.match_type_label
    ui_config:
      type: button_group
      display: inline
  - name: Keyword Contains
    title: "Keyword Contains"
    type: field_filter
    default_value: ''
    allow_multiple_values: false
    required: false
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.keyword
    ui_config:
      type: advanced
      display: inline

  elements:

  # ===========================================================================
  # TAB 1 — Performance Overview
  # ===========================================================================

  - name: ov_logo
    type: text
    tab_name: Performance_Overview
    body_text: '<div style="display:flex;align-items:center;justify-content:flex-end;height:100%;padding:0 12px 0 4px;"><img src="https://usercentrics.com/wp-content/uploads/2020/04/Dept.svg?v=efb74c10d9daf4c6" style="height:30px;display:block;" /></div>'
    row: 0
    col: 0
    width: 3
    height: 2

  - name: ov_vhead
    type: text
    tab_name: Performance_Overview
    # This tile and the caption beside it are the same height and both centre
    # their content, so the two sit on one line by construction. Earlier
    # attempts shifted the title with a negative margin instead, which Looker
    # clipped at the tile edge and hid the title outright.
    body_text: '<div style="display:flex;align-items:center;height:100%;"><div style="width:100%;box-sizing:border-box;background:#1E1E1E;border-radius:8px;padding:12px 18px;font-family:''Inter Tight'',Inter,''Helvetica Neue'',Arial,sans-serif;"><div style="font-size:19px;font-weight:600;letter-spacing:0.09em;text-transform:uppercase;color:#FFFFFF;text-align:center;">Performance Overview</div></div></div>'
    row: 0
    col: 3
    width: 21
    height: 2

  - name: ov_sect_snapshot
    type: text
    tab_name: Performance_Overview
    body_text: '<div style="display:flex;align-items:center;height:100%;"><div style="width:100%;box-sizing:border-box;background:#1E1E1E;border-radius:8px;padding:10px 18px;font-family:''Inter Tight'',Inter,''Helvetica Neue'',Arial,sans-serif;"><div style="font-size:15px;font-weight:600;letter-spacing:0.09em;text-transform:uppercase;color:#FFFFFF;text-align:center;">Performance snapshot</div></div></div>'
    row: 3
    col: 0
    width: 24
    height: 2

  - name: Metric Set
    type: filter
    tab_name: Performance_Overview
    row: 5
    col: 0
    width: 24
    height: 1

  - name: ov_kpi_1
    title: ''
    tab_name: Performance_Overview
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: single_value
    fields: [stokke_pacing_looker_dtable.popup_kpi_1, stokke_pacing_looker_dtable.kpi_1_prior,
      stokke_pacing_looker_dtable.kpi_1_delta_pct]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    limit: 1
    show_single_value_title: false
    show_comparison: false
    listen:
      Date Range: stokke_pacing_looker_dtable.scorecard_date_range
      Compare: stokke_pacing_looker_dtable.comparison_mode
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
      Metric Set: stokke_pacing_looker_dtable.kpi_1_selector
    row: 6
    col: 0
    width: 4
    height: 4

  - name: ov_kpi_2
    title: ''
    tab_name: Performance_Overview
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: single_value
    fields: [stokke_pacing_looker_dtable.popup_kpi_2_sel, stokke_pacing_looker_dtable.kpi_2_sel_prior,
      stokke_pacing_looker_dtable.kpi_2_sel_delta_pct, stokke_pacing_looker_dtable.win_sel_conversions]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    limit: 1
    show_single_value_title: false
    show_comparison: false
    listen:
      Date Range: stokke_pacing_looker_dtable.scorecard_date_range
      Compare: stokke_pacing_looker_dtable.comparison_mode
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
      Metric Set: stokke_pacing_looker_dtable.kpi_2_selector
      Selected Conversion: stokke_pacing_looker_dtable.conversion_type_filter
    row: 6
    col: 4
    width: 4
    height: 4

  - name: ov_kpi_3
    title: ''
    tab_name: Performance_Overview
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: single_value
    fields: [stokke_pacing_looker_dtable.popup_kpi_3_sel, stokke_pacing_looker_dtable.kpi_3_sel_prior,
      stokke_pacing_looker_dtable.kpi_3_sel_delta_pct, stokke_pacing_looker_dtable.win_sel_conversions]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    limit: 1
    show_single_value_title: false
    show_comparison: false
    listen:
      Date Range: stokke_pacing_looker_dtable.scorecard_date_range
      Compare: stokke_pacing_looker_dtable.comparison_mode
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
      Metric Set: stokke_pacing_looker_dtable.kpi_3_selector
      Selected Conversion: stokke_pacing_looker_dtable.conversion_type_filter
    row: 6
    col: 8
    width: 4
    height: 4

  - name: ov_kpi_4
    title: ''
    tab_name: Performance_Overview
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: single_value
    fields: [stokke_pacing_looker_dtable.popup_kpi_4_sel, stokke_pacing_looker_dtable.kpi_4_sel_prior,
      stokke_pacing_looker_dtable.kpi_4_sel_delta_pct, stokke_pacing_looker_dtable.win_sel_conversions]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    limit: 1
    show_single_value_title: false
    show_comparison: false
    listen:
      Date Range: stokke_pacing_looker_dtable.scorecard_date_range
      Compare: stokke_pacing_looker_dtable.comparison_mode
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
      Metric Set: stokke_pacing_looker_dtable.kpi_4_selector
      Selected Conversion: stokke_pacing_looker_dtable.conversion_type_filter
    row: 6
    col: 12
    width: 4
    height: 4

  - name: ov_kpi_5
    title: ''
    tab_name: Performance_Overview
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: single_value
    fields: [stokke_pacing_looker_dtable.popup_kpi_5_sel, stokke_pacing_looker_dtable.kpi_5_sel_prior,
      stokke_pacing_looker_dtable.kpi_5_sel_delta_pct, stokke_pacing_looker_dtable.win_sel_conversions]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    limit: 1
    show_single_value_title: false
    show_comparison: false
    listen:
      Date Range: stokke_pacing_looker_dtable.scorecard_date_range
      Compare: stokke_pacing_looker_dtable.comparison_mode
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
      Metric Set: stokke_pacing_looker_dtable.kpi_5_selector
      Selected Conversion: stokke_pacing_looker_dtable.conversion_type_filter
    row: 6
    col: 16
    width: 4
    height: 4

  - name: ov_kpi_6
    title: ''
    tab_name: Performance_Overview
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: single_value
    fields: [stokke_pacing_looker_dtable.popup_kpi_6_sel, stokke_pacing_looker_dtable.kpi_6_sel_prior,
      stokke_pacing_looker_dtable.kpi_6_sel_delta_pct, stokke_pacing_looker_dtable.win_sel_conversions]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    limit: 1
    show_single_value_title: false
    show_comparison: false
    listen:
      Date Range: stokke_pacing_looker_dtable.scorecard_date_range
      Compare: stokke_pacing_looker_dtable.comparison_mode
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
      Metric Set: stokke_pacing_looker_dtable.kpi_6_selector
      Selected Conversion: stokke_pacing_looker_dtable.conversion_type_filter
    row: 6
    col: 20
    width: 4
    height: 4

  # --------------------------------------------------------- recent trend
  - name: Trend Metric
    type: filter
    tab_name: Performance_Overview
    row: 12
    col: 0
    width: 8
    height: 1

  - name: Trend Paired With
    type: filter
    tab_name: Performance_Overview
    row: 12
    col: 8
    width: 8
    height: 1

  - name: Trend Grain
    type: filter
    tab_name: Performance_Overview
    row: 12
    col: 16
    width: 8
    height: 1

  - name: ov_sect_trend
    type: text
    tab_name: Performance_Overview
    body_text: '<div style="display:flex;align-items:center;height:100%;"><div style="width:100%;box-sizing:border-box;background:#1E1E1E;border-radius:8px;padding:10px 18px;font-family:''Inter Tight'',Inter,''Helvetica Neue'',Arial,sans-serif;"><div style="font-size:15px;font-weight:600;letter-spacing:0.09em;text-transform:uppercase;color:#FFFFFF;text-align:center;">Recent performance trend</div><div style="font-size:13px;color:#D7D2CE;text-align:center;margin-top:3px;">How did performance move over the selected period?</div></div></div>'
    row: 10
    col: 0
    width: 24
    height: 2

  - name: ov_trend
    title: ''
    tab_name: Performance_Overview
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_column
    series_colors:
      stokke_pacing_looker_dtable.popup_trend_metric: "#F39A72"
      stokke_pacing_looker_dtable.trend_metric_prior: "#B9B0A9"
      stokke_pacing_looker_dtable.trend_paired_current: "#C95773"
      stokke_pacing_looker_dtable.trend_paired_prior: "#9D8D82"
    note_text: "Common pairings — Impressions vs Clicks: is traffic keeping pace with visibility? Clicks vs CPC: are we paying more for the same traffic? Spend vs Conversions: is added spend producing added results? Conversions vs CPA: are results growing efficiently? Clicks vs Conversion Rate: is a change coming from traffic or from the site? Revenue vs ROAS: is value growing efficiently? CPA vs ROAS: are lead cost and return moving together? CPC vs Search Impr. Share: are we paying more to hold our position?"
    note_display: hover
    note_state: collapsed
    # A comparing tile now, not a trending one: Date Range goes into the
    # templated scorecard_date_range and in_cmp_scope prunes the scan, so both
    # windows are in scope. Pivoting cmp_window_label turns the two measures
    # into the prototype's four series — metric and paired metric, each
    # current and comparison. The comparison window is whatever the
    # dashboard's Compare filter says; the tile has no control of its own.
    fields: [stokke_pacing_looker_dtable.cmp_aligned_date, stokke_pacing_looker_dtable.popup_trend_metric,
      stokke_pacing_looker_dtable.trend_metric_prior, stokke_pacing_looker_dtable.trend_paired_current,
      stokke_pacing_looker_dtable.trend_paired_prior]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    sorts: [stokke_pacing_looker_dtable.cmp_aligned_date]
    limit: 500
    x_axis_gridlines: false
    y_axis_gridlines: true
    show_view_names: false
    stacking: ''
    show_value_labels: false
    label_density: 25
    legend_position: center
    point_style: circle
    interpolation: linear
    show_null_points: false
    series_types:
      stokke_pacing_looker_dtable.trend_paired_current: line
      stokke_pacing_looker_dtable.trend_paired_prior: line
    y_axes: [{orientation: left, series: [{axisId: stokke_pacing_looker_dtable.popup_trend_metric,
            id: stokke_pacing_looker_dtable.popup_trend_metric, name: Bars}, {axisId: stokke_pacing_looker_dtable.trend_metric_prior,
            id: stokke_pacing_looker_dtable.trend_metric_prior, name: Bars comparison}],
        showLabels: true, showValues: true, unpinAxis: false, tickDensity: default,
        tickDensityCustom: 5, type: linear}, {orientation: right, series: [
          {axisId: stokke_pacing_looker_dtable.trend_paired_current, id: stokke_pacing_looker_dtable.trend_paired_current,
            name: Line}, {axisId: stokke_pacing_looker_dtable.trend_paired_prior, id: stokke_pacing_looker_dtable.trend_paired_prior,
            name: Line comparison}], showLabels: true, showValues: true, unpinAxis: false,
        tickDensity: default, tickDensityCustom: 5, type: linear}]
    listen:
      Date Range: stokke_pacing_looker_dtable.scorecard_date_range
      Compare: stokke_pacing_looker_dtable.comparison_mode
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
      Trend Metric: stokke_pacing_looker_dtable.trend_metric_selector
      Trend Paired With: stokke_pacing_looker_dtable.trend_paired_selector
      Trend Grain: stokke_pacing_looker_dtable.date_granularity
      Selected Conversion: stokke_pacing_looker_dtable.conversion_type_filter
    row: 13
    col: 0
    width: 24
    height: 8

  # ----------------------------------------------------------- portfolio
  - name: Portfolio Compare By
    type: filter
    tab_name: Performance_Overview
    row: 24
    col: 0
    width: 12
    height: 2

  - name: Portfolio Measure
    type: filter
    tab_name: Performance_Overview
    row: 24
    col: 12
    width: 12
    height: 2

  - name: ov_trend_note
    type: text
    tab_name: Performance_Overview
    body_text: '<div style="display:flex;align-items:center;gap:7px;height:100%;font-family:''Inter Tight'',Inter,''Helvetica Neue'',Arial,sans-serif;"><span style="font-size:15px;line-height:1;color:#1E1E1E;">&#9432;</span><span style="font-size:12.5px;font-weight:600;color:#1E1E1E;">Previous period aligned by position. Select a bar for drill actions.</span></div>'
    row: 21
    col: 0
    width: 24
    height: 1

  - name: ov_sect_portfolio
    type: text
    tab_name: Performance_Overview
    body_text: '<div style="display:flex;align-items:center;height:100%;"><div style="width:100%;box-sizing:border-box;background:#1E1E1E;border-radius:8px;padding:10px 18px;font-family:''Inter Tight'',Inter,''Helvetica Neue'',Arial,sans-serif;"><div style="font-size:15px;font-weight:600;letter-spacing:0.09em;text-transform:uppercase;color:#FFFFFF;text-align:center;">Portfolio performance</div></div></div>'
    row: 22
    col: 0
    width: 24
    height: 2

  - name: ov_portfolio_chart
    title: "Period comparison"
    tab_name: Performance_Overview
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_column
    series_colors:
      stokke_pacing_looker_dtable.popup_portfolio_metric: "#F39A72"
      stokke_pacing_looker_dtable.flex_metric_prior: "#B9B0A9"
    note_text: "When Compare By matches a filter that is already narrowed — Account, say, with a single account selected — this tile has one row to draw."
    note_display: hover
    note_state: collapsed
    fields: [stokke_pacing_looker_dtable.dim_adgroup, stokke_pacing_looker_dtable.popup_portfolio_metric,
      stokke_pacing_looker_dtable.flex_metric_prior]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    sorts: [stokke_pacing_looker_dtable.popup_portfolio_metric desc]
    limit: 12
    x_axis_gridlines: false
    y_axis_gridlines: true
    show_view_names: false
    stacking: ''
    show_value_labels: false
    legend_position: center
    listen:
      Date Range: stokke_pacing_looker_dtable.scorecard_date_range
      Compare: stokke_pacing_looker_dtable.comparison_mode
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
      Portfolio Compare By: stokke_pacing_looker_dtable.dim_adgroup_selector
      Portfolio Measure: stokke_pacing_looker_dtable.flex_metric_selector
      Selected Conversion: stokke_pacing_looker_dtable.conversion_type_filter
    row: 26
    col: 0
    width: 24
    height: 7

  - name: ov_portfolio_table
    title: ''
    tab_name: Performance_Overview
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_grid
    header_background_color: "#000"
    header_font_color: "#FFFF"
    header_text_alignment: center
    header_font_bold: true
    header_font_size: '12'
    rows_font_size: '12'
    show_row_numbers: false
    table_theme: white
    show_view_names: false
    size_to_fit: true
    truncate_text: true
    transpose: false
    fields: [stokke_pacing_looker_dtable.dim_adgroup, stokke_pacing_looker_dtable.popup_portfolio_metric, stokke_pacing_looker_dtable.flex_metric_prior, stokke_pacing_looker_dtable.flex_metric_delta_pct, stokke_pacing_looker_dtable.flex_metric_change, stokke_pacing_looker_dtable.win_clicks, stokke_pacing_looker_dtable.win_spend, stokke_pacing_looker_dtable.win_sel_conversions, stokke_pacing_looker_dtable.win_sel_cpa, stokke_pacing_looker_dtable.win_sel_roas, stokke_pacing_looker_dtable.win_impressionshare]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    sorts: [stokke_pacing_looker_dtable.popup_portfolio_metric desc]
    limit: 25
    truncate_column_names: false
    limit_displayed_rows: false
    series_cell_visualizations:
      stokke_pacing_looker_dtable.popup_portfolio_metric:
        is_active: true
    listen:
      Selected Conversion: stokke_pacing_looker_dtable.conversion_type_filter
      Date Range: stokke_pacing_looker_dtable.scorecard_date_range
      Compare: stokke_pacing_looker_dtable.comparison_mode
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
      Portfolio Compare By: stokke_pacing_looker_dtable.dim_adgroup_selector
      Portfolio Measure: stokke_pacing_looker_dtable.flex_metric_selector
    row: 33
    col: 0
    width: 24
    height: 8

  # ------------------------------------------------- coverage and competition
  - name: Coverage Compare By
    type: filter
    tab_name: Performance_Overview
    row: 43
    col: 0
    width: 12
    height: 1
  - name: Coverage Metric
    type: filter
    tab_name: Performance_Overview
    row: 43
    col: 12
    width: 12
    height: 1

  - name: ov_sect_coverage
    type: text
    tab_name: Performance_Overview
    body_text: '<div style="display:flex;align-items:center;height:100%;"><div style="width:100%;box-sizing:border-box;background:#1E1E1E;border-radius:8px;padding:10px 18px;font-family:''Inter Tight'',Inter,''Helvetica Neue'',Arial,sans-serif;"><div style="font-size:15px;font-weight:600;letter-spacing:0.09em;text-transform:uppercase;color:#FFFFFF;text-align:center;">Search coverage and competition</div><div style="font-size:13px;color:#D7D2CE;text-align:center;margin-top:3px;">How much eligible demand are we capturing, and how are competitors positioned?</div></div></div>'
    row: 41
    col: 0
    width: 24
    height: 2

  - name: ov_coverage_trend
    title: "Coverage By Week, Last 16 Weeks"
    tab_name: Performance_Overview
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_line
    colors: ["#7B5BE3", "#D66BC9", "#63D2D6", "#7CD992", "#8C8681"]
    fields: [stokke_pacing_looker_dtable.week_start_date, stokke_pacing_looker_dtable.dim_coverage, stokke_pacing_looker_dtable.coverage_metric_plain]
    pivots: [stokke_pacing_looker_dtable.dim_coverage]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_last_16_weeks: "Yes"
    sorts: [stokke_pacing_looker_dtable.week_start_date, stokke_pacing_looker_dtable.coverage_metric_plain desc]
    limit: 500
    column_limit: 5
    x_axis_gridlines: false
    y_axis_gridlines: true
    show_view_names: false
    show_value_labels: false
    point_style: circle
    interpolation: linear
    legend_position: center
    listen:
      Coverage Compare By: stokke_pacing_looker_dtable.dim_coverage_selector
      Coverage Metric: stokke_pacing_looker_dtable.coverage_metric_selector
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
    row: 44
    col: 0
    width: 11
    height: 8

  - name: ov_coverage_table
    title: "Coverage Breakdown"
    tab_name: Performance_Overview
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_grid
    header_background_color: "#000"
    header_font_color: "#FFFF"
    header_text_alignment: center
    header_font_bold: true
    header_font_size: '12'
    rows_font_size: '12'
    show_row_numbers: false
    table_theme: white
    show_view_names: false
    size_to_fit: true
    truncate_text: true
    transpose: false
    fields: [stokke_pacing_looker_dtable.dim_coverage, stokke_pacing_looker_dtable.popup_coverage_metric, stokke_pacing_looker_dtable.coverage_metric_prior, stokke_pacing_looker_dtable.coverage_metric_delta_pct, stokke_pacing_looker_dtable.coverage_metric_change, stokke_pacing_looker_dtable.win_spend, stokke_pacing_looker_dtable.win_sel_conversions, stokke_pacing_looker_dtable.win_impressionshare]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    sorts: [stokke_pacing_looker_dtable.win_spend desc]
    limit: 25
    truncate_column_names: false
    limit_displayed_rows: false
    series_cell_visualizations:
      stokke_pacing_looker_dtable.popup_coverage_metric:
        is_active: true
    listen:
      Selected Conversion: stokke_pacing_looker_dtable.conversion_type_filter
      Date Range: stokke_pacing_looker_dtable.scorecard_date_range
      Compare: stokke_pacing_looker_dtable.comparison_mode
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
      Coverage Compare By: stokke_pacing_looker_dtable.dim_coverage_selector
      Coverage Metric: stokke_pacing_looker_dtable.coverage_metric_selector
    row: 44
    col: 11
    width: 13
    height: 8

  # ===========================================================================
  # TAB 2 — Performance Pacing
  # ===========================================================================

  - name: pc_logo
    type: text
    tab_name: Performance_Pacing
    body_text: '<div style="display:flex;align-items:center;justify-content:flex-end;height:100%;padding:0 12px 0 4px;"><img src="https://usercentrics.com/wp-content/uploads/2020/04/Dept.svg?v=efb74c10d9daf4c6" style="height:30px;display:block;" /></div>'
    row: 0
    col: 0
    width: 3
    height: 2

  - name: pc_header
    type: text
    tab_name: Performance_Pacing
    body_text: '<div style="display:flex;align-items:center;gap:18px;height:100%;padding:0 20px;"><span style="margin-left:auto;font-family:''Inter Tight'',Inter,''Helvetica Neue'',Arial,sans-serif;font-size:12px;color:#534F4B;border:1px solid #D7D2CE;border-radius:999px;padding:2px 10px;">Window set on this page</span></div>'
    row: 2
    col: 0
    width: 24
    height: 1

  - name: pc_vhead
    type: text
    tab_name: Performance_Pacing
    body_text: '<div style="display:flex;align-items:center;height:100%;"><div style="width:100%;box-sizing:border-box;background:#1E1E1E;border-radius:8px;padding:12px 18px;font-family:''Inter Tight'',Inter,''Helvetica Neue'',Arial,sans-serif;"><div style="font-size:19px;font-weight:600;letter-spacing:0.09em;text-transform:uppercase;color:#FFFFFF;text-align:center;">Performance Pacing</div><div style="font-size:13px;color:#D7D2CE;text-align:center;margin-top:3px;">Is Paid Search performance increasing, decreasing or holding across meaningful comparison windows? Every tile on this page except the longer-run trend uses the <b>Comparison window</b> below, anchored on the latest date in the data — the dashboard date range does not apply here.</div></div></div>'
    row: 0
    col: 3
    width: 21
    height: 2


  - name: pc_kpi_spend
    title: ''
    tab_name: Performance_Pacing
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: single_value
    fields: [stokke_pacing_looker_dtable.popup_win_spend, stokke_pacing_looker_dtable.win_spend_prior, stokke_pacing_looker_dtable.win_spend_delta_pct]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    limit: 1
    show_single_value_title: false
    show_comparison: false
    listen:
      Comparison Window: stokke_pacing_looker_dtable.comparison_window
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
    row: 6
    col: 0
    width: 4
    height: 4

  - name: pc_kpi_clicks
    title: ''
    tab_name: Performance_Pacing
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: single_value
    fields: [stokke_pacing_looker_dtable.popup_win_clicks, stokke_pacing_looker_dtable.win_clicks_prior, stokke_pacing_looker_dtable.win_clicks_delta_pct]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    limit: 1
    show_single_value_title: false
    show_comparison: false
    listen:
      Comparison Window: stokke_pacing_looker_dtable.comparison_window
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
    row: 6
    col: 4
    width: 4
    height: 4

  - name: pc_kpi_conversions
    title: ''
    tab_name: Performance_Pacing
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: single_value
    fields: [stokke_pacing_looker_dtable.popup_win_sel_conversions, stokke_pacing_looker_dtable.win_sel_conversions_prior, stokke_pacing_looker_dtable.win_sel_conversions_delta_pct]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    limit: 1
    show_single_value_title: false
    show_comparison: false
    listen:
      Selected Conversion: stokke_pacing_looker_dtable.conversion_type_filter
      Comparison Window: stokke_pacing_looker_dtable.comparison_window
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
    row: 6
    col: 8
    width: 4
    height: 4

  - name: pc_kpi_cpa
    title: ''
    tab_name: Performance_Pacing
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: single_value
    fields: [stokke_pacing_looker_dtable.popup_win_sel_cpa, stokke_pacing_looker_dtable.win_sel_cpa, stokke_pacing_looker_dtable.win_sel_cpa_prior, stokke_pacing_looker_dtable.win_sel_cpa_delta_pct]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    limit: 1
    show_single_value_title: false
    show_comparison: false
    listen:
      Selected Conversion: stokke_pacing_looker_dtable.conversion_type_filter
      Comparison Window: stokke_pacing_looker_dtable.comparison_window
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
    row: 6
    col: 12
    width: 4
    height: 4

  - name: pc_kpi_roas
    title: ''
    tab_name: Performance_Pacing
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: single_value
    fields: [stokke_pacing_looker_dtable.popup_win_sel_roas, stokke_pacing_looker_dtable.win_sel_roas_prior, stokke_pacing_looker_dtable.win_sel_roas_delta_pct]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    limit: 1
    show_single_value_title: false
    show_comparison: false
    listen:
      Selected Conversion: stokke_pacing_looker_dtable.conversion_type_filter
      Comparison Window: stokke_pacing_looker_dtable.comparison_window
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
    row: 6
    col: 16
    width: 4
    height: 4

  - name: pc_kpi_is
    title: ''
    tab_name: Performance_Pacing
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: single_value
    fields: [stokke_pacing_looker_dtable.popup_win_is, stokke_pacing_looker_dtable.win_impressionshare_prior, stokke_pacing_looker_dtable.win_impressionshare_delta_pct]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    limit: 1
    show_single_value_title: false
    show_comparison: false
    listen:
      Comparison Window: stokke_pacing_looker_dtable.comparison_window
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
    row: 6
    col: 20
    width: 4
    height: 4

  - name: Cumulative Metric
    type: filter
    tab_name: Performance_Pacing
    row: 10
    col: 0
    width: 6
    height: 1

  - name: Efficiency Metric
    type: filter
    tab_name: Performance_Pacing
    row: 10
    col: 6
    width: 6
    height: 1

  # The prototype draws a running total across the window and lays the two
  # windows on top of each other by day position. Same thing here: day of
  # window on x, window pivoted, and a running_total table calculation for the
  # cumulative line. `cumulative_metric` is correct here even though the tile
  # compares windows — the pivot, not a measure filter, splits the series, and
  # `in_cmp_scope` already limits the rows to the two windows.
  - name: pc_cumulative
    title: "Cumulative, Current Vs Comparison Window"
    tab_name: Performance_Pacing
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_line
    series_colors:
      Current - cumulative: "#63D2D6"
      Comparison - cumulative: "#7CD992"
      Current - 1 - cumulative: "#F39A72"
      Comparison - 2 - cumulative: "#B9B0A9"
    fields: [stokke_pacing_looker_dtable.cmp_day_index, stokke_pacing_looker_dtable.cmp_window_label,
      stokke_pacing_looker_dtable.cumulative_metric]
    pivots: [stokke_pacing_looker_dtable.cmp_window_label]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    sorts: [stokke_pacing_looker_dtable.cmp_day_index]
    limit: 500
    column_limit: 2
    dynamic_fields:
    - table_calculation: cumulative
      label: "Cumulative"
      expression: "running_total(${stokke_pacing_looker_dtable.cumulative_metric})"
      value_format_name: decimal_0
      _kind_hint: measure
      _type_hint: number
    hidden_fields: [stokke_pacing_looker_dtable.cumulative_metric]
    x_axis_gridlines: false
    y_axis_gridlines: true
    show_view_names: false
    show_value_labels: false
    point_style: none
    interpolation: linear
    legend_position: center
    listen:
      Comparison Window: stokke_pacing_looker_dtable.comparison_window
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
      Cumulative Metric: stokke_pacing_looker_dtable.cumulative_metric_selector
      Selected Conversion: stokke_pacing_looker_dtable.conversion_type_filter
    row: 11
    col: 0
    width: 12
    height: 8

  - name: pc_efficiency
    title: "Efficiency By Day Of Window"
    tab_name: Performance_Pacing
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_line
    series_colors:
      Current - stokke_pacing_looker_dtable.plain_paired_metric: "#63D2D6"
      Comparison - stokke_pacing_looker_dtable.plain_paired_metric: "#7CD992"
      Comparison - 2 - stokke_pacing_looker_dtable.plain_paired_metric: "#B9B0A9"
      Current - 1 - stokke_pacing_looker_dtable.plain_paired_metric: "#F39A72"
    fields: [stokke_pacing_looker_dtable.cmp_day_index, stokke_pacing_looker_dtable.cmp_window_label,
      stokke_pacing_looker_dtable.plain_paired_metric]
    pivots: [stokke_pacing_looker_dtable.cmp_window_label]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    sorts: [stokke_pacing_looker_dtable.cmp_day_index]
    limit: 500
    column_limit: 2
    x_axis_gridlines: false
    y_axis_gridlines: true
    show_view_names: false
    show_value_labels: false
    point_style: none
    interpolation: linear
    legend_position: center
    listen:
      Comparison Window: stokke_pacing_looker_dtable.comparison_window
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
      Efficiency Metric: stokke_pacing_looker_dtable.plain_paired_metric_selector
      Selected Conversion: stokke_pacing_looker_dtable.conversion_type_filter
    row: 11
    col: 12
    width: 12
    height: 8

  - name: pc_sect_change
    type: text
    tab_name: Performance_Pacing
    body_text: '<div style="display:flex;align-items:center;height:100%;"><div style="width:100%;box-sizing:border-box;background:#1E1E1E;border-radius:8px;padding:10px 18px;font-family:''Inter Tight'',Inter,''Helvetica Neue'',Arial,sans-serif;"><div style="font-size:15px;font-weight:600;letter-spacing:0.09em;text-transform:uppercase;color:#FFFFFF;text-align:center;">Performance change</div></div></div>'
    row: 19
    col: 0
    width: 24
    height: 2

  - name: Change Breakdown
    type: filter
    tab_name: Performance_Pacing
    row: 21
    col: 0
    width: 6
    height: 1

  - name: Change Measure
    type: filter
    tab_name: Performance_Pacing
    row: 21
    col: 6
    width: 6
    height: 1

  - name: pc_change_table
    title: "Performance Change By Breakdown"
    tab_name: Performance_Pacing
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_grid
    header_background_color: "#000"
    header_font_color: "#FFFF"
    header_text_alignment: center
    header_font_bold: true
    header_font_size: '12'
    rows_font_size: '12'
    show_row_numbers: false
    table_theme: white
    show_view_names: false
    size_to_fit: true
    truncate_text: true
    transpose: false
    fields: [stokke_pacing_looker_dtable.dim_adgroup, stokke_pacing_looker_dtable.popup_pacing_metric,
      stokke_pacing_looker_dtable.flex_metric_prior, stokke_pacing_looker_dtable.flex_metric_delta_abs,
      stokke_pacing_looker_dtable.flex_metric_delta_pct]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    sorts: [magnitude_of_change desc]
    limit: 25
    dynamic_fields:
    - table_calculation: magnitude_of_change
      label: "Magnitude of change"
      expression: "abs(${stokke_pacing_looker_dtable.flex_metric_delta_abs})"
      _kind_hint: measure
      _type_hint: number
    hidden_fields: [magnitude_of_change]
    truncate_column_names: false
    limit_displayed_rows: false
    series_cell_visualizations:
      stokke_pacing_looker_dtable.popup_pacing_metric:
        is_active: true
    listen:
      Comparison Window: stokke_pacing_looker_dtable.comparison_window
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
      Change Breakdown: stokke_pacing_looker_dtable.dim_adgroup_selector
      Change Measure: stokke_pacing_looker_dtable.flex_metric_selector
      Selected Conversion: stokke_pacing_looker_dtable.conversion_type_filter
    row: 22
    col: 0
    width: 24
    height: 9

  - name: pc_sect_longrun
    type: text
    tab_name: Performance_Pacing
    body_text: '<div style="display:flex;align-items:center;height:100%;"><div style="width:100%;box-sizing:border-box;background:#1E1E1E;border-radius:8px;padding:10px 18px;font-family:''Inter Tight'',Inter,''Helvetica Neue'',Arial,sans-serif;"><div style="font-size:15px;font-weight:600;letter-spacing:0.09em;text-transform:uppercase;color:#FFFFFF;text-align:center;">Longer-run trend</div></div></div>'
    row: 31
    col: 0
    width: 24
    height: 2

  - name: Longer Run Grain
    type: filter
    tab_name: Performance_Pacing
    row: 33
    col: 0
    width: 6
    height: 1

  - name: Longer Run Metric
    type: filter
    tab_name: Performance_Pacing
    row: 33
    col: 6
    width: 6
    height: 1

  - name: Longer Run Paired With
    type: filter
    tab_name: Performance_Pacing
    row: 33
    col: 12
    width: 6
    height: 1

  - name: pc_longrun
    title: "Longer-Run Trend"
    tab_name: Performance_Pacing
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_column
    series_colors:
      stokke_pacing_looker_dtable.popup_longrun_metric: "#F39A72"
      stokke_pacing_looker_dtable.longrun_paired_metric: "#9D8D82"
    note_text: "Common pairings — Impressions vs Clicks: is traffic keeping pace with visibility? Clicks vs CPC: are we paying more for the same traffic? Spend vs Conversions: is added spend producing added results? Conversions vs CPA: are results growing efficiently? Clicks vs Conversion Rate: is a change coming from traffic or from the site? Revenue vs ROAS: is value growing efficiently? CPA vs ROAS: are lead cost and return moving together? CPC vs Search Impr. Share: are we paying more to hold our position?"
    note_display: hover
    note_state: collapsed
    fields: [stokke_pacing_looker_dtable.longrun_bucket_v3, stokke_pacing_looker_dtable.popup_longrun_metric,
      stokke_pacing_looker_dtable.longrun_paired_metric]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_longrun_window_v3: "Yes"
    sorts: [stokke_pacing_looker_dtable.longrun_bucket_v3]
    limit: 30
    x_axis_gridlines: false
    y_axis_gridlines: true
    show_view_names: false
    stacking: ''
    show_value_labels: false
    legend_position: center
    point_style: none
    interpolation: linear
    show_null_points: false
    series_types:
      stokke_pacing_looker_dtable.longrun_paired_metric: line
    y_axes: [{label: '', orientation: left, series: [{axisId: stokke_pacing_looker_dtable.popup_longrun_metric,
            id: stokke_pacing_looker_dtable.popup_longrun_metric, name: Bars}], showLabels: true,
        showValues: true, unpinAxis: false, tickDensity: default, tickDensityCustom: 5,
        type: linear}, {label: '', orientation: right, series: [{axisId: stokke_pacing_looker_dtable.longrun_paired_metric,
            id: stokke_pacing_looker_dtable.longrun_paired_metric, name: Line}], showLabels: true,
        showValues: true, unpinAxis: false, tickDensity: default, tickDensityCustom: 5,
        type: linear}]
    listen:
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
      Longer Run Grain: stokke_pacing_looker_dtable.longrun_grain_v3
      Longer Run Metric: stokke_pacing_looker_dtable.plain_metric_selector
      Longer Run Paired With: stokke_pacing_looker_dtable.longrun_paired_metric_selector
      Selected Conversion: stokke_pacing_looker_dtable.conversion_type_filter
    row: 34
    col: 0
    width: 24
    height: 8

  # ===========================================================================
  # TAB 3 — Campaign Deep Dive
  # ===========================================================================

  - name: dd_logo
    type: text
    tab_name: Campaign_Deep_Dive
    body_text: '<div style="display:flex;align-items:center;justify-content:flex-end;height:100%;padding:0 12px 0 4px;"><img src="https://usercentrics.com/wp-content/uploads/2020/04/Dept.svg?v=efb74c10d9daf4c6" style="height:30px;display:block;" /></div>'
    row: 0
    col: 0
    width: 3
    height: 2

  - name: dd_header
    type: text
    tab_name: Campaign_Deep_Dive
    body_text: '<div style="display:flex;align-items:center;gap:18px;height:100%;padding:0 20px;"><span style="margin-left:auto;font-family:''Inter Tight'',Inter,''Helvetica Neue'',Arial,sans-serif;font-size:12px;color:#534F4B;border:1px solid #D7D2CE;border-radius:999px;padding:2px 10px;">Set the Campaign filter to diagnose one campaign</span></div>'
    row: 2
    col: 0
    width: 24
    height: 1

  - name: dd_vhead
    type: text
    tab_name: Campaign_Deep_Dive
    body_text: '<div style="display:flex;align-items:center;height:100%;"><div style="width:100%;box-sizing:border-box;background:#1E1E1E;border-radius:8px;padding:12px 18px;font-family:''Inter Tight'',Inter,''Helvetica Neue'',Arial,sans-serif;"><div style="font-size:19px;font-weight:600;letter-spacing:0.09em;text-transform:uppercase;color:#FFFFFF;text-align:center;">Campaign Deep Dive</div><div style="font-size:13px;color:#D7D2CE;text-align:center;margin-top:3px;">What is driving the campaign result? Structure and queries first, then coverage, then where and how it converts. Every table compares the selected date range against the window chosen in <b>Compare</b>.</div></div></div>'
    row: 0
    col: 3
    width: 21
    height: 2

  - name: dd_context
    title: "Campaigns In Scope"
    tab_name: Campaign_Deep_Dive
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_grid
    header_background_color: "#000"
    header_font_color: "#FFFF"
    header_text_alignment: center
    header_font_bold: true
    header_font_size: '12'
    rows_font_size: '12'
    show_row_numbers: false
    table_theme: white
    show_view_names: false
    size_to_fit: true
    truncate_text: true
    transpose: false
    fields: [stokke_pacing_looker_dtable.campaign, stokke_pacing_looker_dtable.channel, stokke_pacing_looker_dtable.publisher, stokke_pacing_looker_dtable.win_clicks, stokke_pacing_looker_dtable.win_spend, stokke_pacing_looker_dtable.win_sel_conversions, stokke_pacing_looker_dtable.win_sel_cpa, stokke_pacing_looker_dtable.win_sel_roas, stokke_pacing_looker_dtable.win_impressionshare, stokke_pacing_looker_dtable.win_spend_delta_pct]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    sorts: [stokke_pacing_looker_dtable.win_spend desc]
    limit: 40
    truncate_column_names: false
    limit_displayed_rows: false
    series_cell_visualizations:
      stokke_pacing_looker_dtable.win_spend:
        is_active: true
    listen:
      Device: stokke_pacing_looker_dtable.device_label
      Ad Group: stokke_pacing_looker_dtable.ad_group
      Selected Conversion: stokke_pacing_looker_dtable.conversion_type_filter
      Date Range: stokke_pacing_looker_dtable.scorecard_date_range
      Compare: stokke_pacing_looker_dtable.comparison_mode
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
    row: 3
    col: 0
    width: 24
    height: 7

  - name: Deep Trend Metric
    type: filter
    tab_name: Campaign_Deep_Dive
    row: 10
    col: 0
    width: 8
    height: 1

  - name: Deep Trend Paired With
    type: filter
    tab_name: Campaign_Deep_Dive
    row: 10
    col: 8
    width: 8
    height: 1

  - name: Deep Trend Grain
    type: filter
    tab_name: Campaign_Deep_Dive
    row: 10
    col: 16
    width: 8
    height: 1

  - name: dd_trend
    title: "Campaign Performance Trend — When Did The Result Change?"
    tab_name: Campaign_Deep_Dive
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_column
    series_colors:
      stokke_pacing_looker_dtable.popup_trend_metric: "#F39A72"
      stokke_pacing_looker_dtable.trend_metric_prior: "#B9B0A9"
      stokke_pacing_looker_dtable.trend_paired_current: "#C9573B"
      stokke_pacing_looker_dtable.trend_paired_prior: "#9D8D82"
    note_text: "Common pairings — Impressions vs Clicks: is traffic keeping pace with visibility? Clicks vs CPC: are we paying more for the same traffic? Spend vs Conversions: is added spend producing added results? Conversions vs CPA: are results growing efficiently? Clicks vs Conversion Rate: is a change coming from traffic or from the site? Revenue vs ROAS: is value growing efficiently? CPA vs ROAS: are lead cost and return moving together? CPC vs Search Impr. Share: are we paying more to hold our position?"
    note_display: hover
    note_state: collapsed
    # Comparing tile, like the Overview trend it mirrors: Date Range goes into
    # the templated filter, in_cmp_scope prunes the scan, and the four window
    # measures give current and comparison for both the metric and the paired
    # metric. Same Trend parameters underneath, so no new measures were needed.
    fields: [stokke_pacing_looker_dtable.cmp_aligned_date, stokke_pacing_looker_dtable.popup_trend_metric,
      stokke_pacing_looker_dtable.trend_metric_prior, stokke_pacing_looker_dtable.trend_paired_current,
      stokke_pacing_looker_dtable.trend_paired_prior]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    sorts: [stokke_pacing_looker_dtable.cmp_aligned_date]
    limit: 500
    x_axis_gridlines: false
    y_axis_gridlines: true
    show_view_names: false
    stacking: ''
    show_value_labels: false
    label_density: 25
    legend_position: center
    point_style: circle
    interpolation: linear
    show_null_points: false
    series_types:
      stokke_pacing_looker_dtable.trend_paired_current: line
      stokke_pacing_looker_dtable.trend_paired_prior: line
    y_axes: [{orientation: left, series: [{axisId: stokke_pacing_looker_dtable.popup_trend_metric,
            id: stokke_pacing_looker_dtable.popup_trend_metric, name: Bars}, {axisId: stokke_pacing_looker_dtable.trend_metric_prior,
            id: stokke_pacing_looker_dtable.trend_metric_prior, name: Bars comparison}],
        showLabels: true, showValues: true, unpinAxis: false, tickDensity: default,
        tickDensityCustom: 5, type: linear}, {orientation: right, series: [
          {axisId: stokke_pacing_looker_dtable.trend_paired_current, id: stokke_pacing_looker_dtable.trend_paired_current,
            name: Line}, {axisId: stokke_pacing_looker_dtable.trend_paired_prior, id: stokke_pacing_looker_dtable.trend_paired_prior,
            name: Line comparison}], showLabels: true, showValues: true, unpinAxis: false,
        tickDensity: default, tickDensityCustom: 5, type: linear}]
    listen:
      Device: stokke_pacing_looker_dtable.device_label
      Ad Group: stokke_pacing_looker_dtable.ad_group
      Date Range: stokke_pacing_looker_dtable.scorecard_date_range
      Compare: stokke_pacing_looker_dtable.comparison_mode
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
      Deep Trend Metric: stokke_pacing_looker_dtable.trend_metric_selector
      Deep Trend Paired With: stokke_pacing_looker_dtable.trend_paired_selector
      Deep Trend Grain: stokke_pacing_looker_dtable.date_granularity
      Selected Conversion: stokke_pacing_looker_dtable.conversion_type_filter
    row: 11
    col: 0
    width: 24
    height: 8

  # ------------------------------------------------- layer: structure & queries
  - name: dd_layer_structure
    type: text
    tab_name: Campaign_Deep_Dive
    body_text: '<div style="display:flex;align-items:center;height:100%;"><div style="width:100%;box-sizing:border-box;background:#1E1E1E;border-radius:8px;padding:10px 18px;font-family:''Inter Tight'',Inter,''Helvetica Neue'',Arial,sans-serif;"><div style="font-size:15px;font-weight:600;letter-spacing:0.09em;text-transform:uppercase;color:#FFFFFF;text-align:center;">Structure and queries</div></div></div>'
    row: 19
    col: 0
    width: 24
    height: 2

  - name: Ad Group Measure
    type: filter
    tab_name: Campaign_Deep_Dive
    row: 21
    col: 0
    width: 24
    height: 1

  - name: dd_adgroups
    title: "Ad Group Performance — Which Ad Groups Carry The Result And The Change?"
    tab_name: Campaign_Deep_Dive
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_grid
    header_background_color: "#000"
    header_font_color: "#FFFF"
    header_text_alignment: center
    header_font_bold: true
    header_font_size: '12'
    rows_font_size: '12'
    show_row_numbers: false
    table_theme: white
    show_view_names: false
    size_to_fit: true
    truncate_text: true
    transpose: false
    fields: [stokke_pacing_looker_dtable.campaign, stokke_pacing_looker_dtable.ad_group, stokke_pacing_looker_dtable.popup_adgroup_metric, stokke_pacing_looker_dtable.flex_metric_prior, stokke_pacing_looker_dtable.flex_metric_delta_pct, stokke_pacing_looker_dtable.win_clicks, stokke_pacing_looker_dtable.win_spend, stokke_pacing_looker_dtable.win_sel_conversions, stokke_pacing_looker_dtable.win_sel_cpa, stokke_pacing_looker_dtable.win_roas, stokke_pacing_looker_dtable.win_impressionshare]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    sorts: [stokke_pacing_looker_dtable.popup_adgroup_metric desc]
    limit: 25
    truncate_column_names: false
    limit_displayed_rows: false
    series_cell_visualizations:
      stokke_pacing_looker_dtable.popup_adgroup_metric:
        is_active: true
    listen:
      Device: stokke_pacing_looker_dtable.device_label
      Ad Group: stokke_pacing_looker_dtable.ad_group
      Date Range: stokke_pacing_looker_dtable.scorecard_date_range
      Compare: stokke_pacing_looker_dtable.comparison_mode
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
      Ad Group Measure: stokke_pacing_looker_dtable.flex_metric_selector
      Selected Conversion: stokke_pacing_looker_dtable.conversion_type_filter
    row: 22
    col: 0
    width: 24
    height: 8

  - name: Match Type
    type: filter
    tab_name: Campaign_Deep_Dive
    row: 20
    col: 0
    width: 24
    height: 1

  - name: Keyword Contains
    type: filter
    tab_name: Campaign_Deep_Dive
    row: 29
    col: 0
    width: 24
    height: 1

  - name: Keyword View By
    type: filter
    tab_name: Campaign_Deep_Dive
    row: 30
    col: 0
    width: 12
    height: 1

  - name: Keyword Measure
    type: filter
    tab_name: Campaign_Deep_Dive
    row: 30
    col: 12
    width: 12
    height: 1

  - name: dd_keyword_trend
    title: "Keyword Trend — When Did The Keyword Result Change?"
    tab_name: Campaign_Deep_Dive
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_column
    series_colors:
      stokke_pacing_looker_dtable.popup_trend_metric: "#F39A72"
      stokke_pacing_looker_dtable.trend_metric_prior: "#B9B0A9"
      stokke_pacing_looker_dtable.trend_paired_current: "#C9573B"
      stokke_pacing_looker_dtable.trend_paired_prior: "#9D8D82"
    note_text: "Search campaigns only, on keyword rows. Reads the same Deep Trend metric, pairing and grain as the campaign trend above, and narrows to whatever Match Type and Keyword contains are set to."
    note_display: hover
    note_state: collapsed
    # Same shape as dd_trend, pinned to Keyword rows instead of AdGroup so the
    # keyword filters bite. It reuses the Deep Trend parameters rather than
    # adding a fourth metric selector to the page.
    fields: [stokke_pacing_looker_dtable.cmp_aligned_date, stokke_pacing_looker_dtable.popup_trend_metric,
      stokke_pacing_looker_dtable.trend_metric_prior, stokke_pacing_looker_dtable.trend_paired_current,
      stokke_pacing_looker_dtable.trend_paired_prior]
    filters:
      stokke_pacing_looker_dtable.granularity: "Keyword"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    sorts: [stokke_pacing_looker_dtable.cmp_aligned_date]
    limit: 500
    x_axis_gridlines: false
    y_axis_gridlines: true
    show_view_names: false
    stacking: ''
    show_value_labels: false
    label_density: 25
    legend_position: center
    point_style: circle
    interpolation: linear
    show_null_points: false
    series_types:
      stokke_pacing_looker_dtable.trend_paired_current: line
      stokke_pacing_looker_dtable.trend_paired_prior: line
    y_axes: [{orientation: left, series: [{axisId: stokke_pacing_looker_dtable.popup_trend_metric,
            id: stokke_pacing_looker_dtable.popup_trend_metric, name: Bars}, {axisId: stokke_pacing_looker_dtable.trend_metric_prior,
            id: stokke_pacing_looker_dtable.trend_metric_prior, name: Bars comparison}],
        showLabels: true, showValues: true, unpinAxis: false, tickDensity: default,
        tickDensityCustom: 5, type: linear}, {orientation: right, series: [
          {axisId: stokke_pacing_looker_dtable.trend_paired_current, id: stokke_pacing_looker_dtable.trend_paired_current,
            name: Line}, {axisId: stokke_pacing_looker_dtable.trend_paired_prior, id: stokke_pacing_looker_dtable.trend_paired_prior,
            name: Line comparison}], showLabels: true, showValues: true, unpinAxis: false,
        tickDensity: default, tickDensityCustom: 5, type: linear}]
    listen:
      Keyword Contains: stokke_pacing_looker_dtable.keyword
      Match Type: stokke_pacing_looker_dtable.match_type_label
      Device: stokke_pacing_looker_dtable.device_label
      Ad Group: stokke_pacing_looker_dtable.ad_group
      Date Range: stokke_pacing_looker_dtable.scorecard_date_range
      Compare: stokke_pacing_looker_dtable.comparison_mode
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
      Deep Trend Metric: stokke_pacing_looker_dtable.trend_metric_selector
      Deep Trend Paired With: stokke_pacing_looker_dtable.trend_paired_selector
      Deep Trend Grain: stokke_pacing_looker_dtable.date_granularity
      Selected Conversion: stokke_pacing_looker_dtable.conversion_type_filter
    row: 31
    col: 0
    width: 24
    height: 8

  - name: dd_keywords
    title: "Keyword Performance — Which Keywords And Match Types Drive The Result?"
    tab_name: Campaign_Deep_Dive
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_grid
    header_background_color: "#000"
    header_font_color: "#FFFF"
    header_text_alignment: center
    header_font_bold: true
    header_font_size: '12'
    rows_font_size: '12'
    show_row_numbers: false
    table_theme: white
    show_view_names: false
    size_to_fit: true
    truncate_text: true
    transpose: false
    note_text: "This view applies to Search campaigns only. Performance Max has no keywords, search terms or match types."
    note_display: hover
    note_state: collapsed
    fields: [stokke_pacing_looker_dtable.dim_keyword, stokke_pacing_looker_dtable.popup_keyword_metric, stokke_pacing_looker_dtable.flex_basic_metric_prior, stokke_pacing_looker_dtable.flex_basic_metric_delta_pct, stokke_pacing_looker_dtable.win_clicks, stokke_pacing_looker_dtable.win_spend, stokke_pacing_looker_dtable.win_sel_conversions, stokke_pacing_looker_dtable.win_sel_cpa, stokke_pacing_looker_dtable.win_roas]
    filters:
      stokke_pacing_looker_dtable.granularity: "Keyword"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    sorts: [stokke_pacing_looker_dtable.popup_keyword_metric desc]
    limit: 25
    truncate_column_names: false
    limit_displayed_rows: false
    series_cell_visualizations:
      stokke_pacing_looker_dtable.popup_keyword_metric:
        is_active: true
    listen:
      Keyword Contains: stokke_pacing_looker_dtable.keyword
      Match Type: stokke_pacing_looker_dtable.match_type_label
      Device: stokke_pacing_looker_dtable.device_label
      Ad Group: stokke_pacing_looker_dtable.ad_group
      Date Range: stokke_pacing_looker_dtable.scorecard_date_range
      Compare: stokke_pacing_looker_dtable.comparison_mode
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
      Keyword View By: stokke_pacing_looker_dtable.dim_keyword_selector
      Keyword Measure: stokke_pacing_looker_dtable.flex_basic_metric_selector
      Selected Conversion: stokke_pacing_looker_dtable.conversion_type_filter
    row: 39
    col: 0
    width: 24
    height: 8

  - name: Term View By
    type: filter
    tab_name: Campaign_Deep_Dive
    row: 47
    col: 0
    width: 12
    height: 1

  - name: Term Measure
    type: filter
    tab_name: Campaign_Deep_Dive
    row: 47
    col: 12
    width: 12
    height: 1

  - name: dd_terms
    title: "Search Term Performance — Which Queries Drive The Result?"
    tab_name: Campaign_Deep_Dive
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_grid
    header_background_color: "#000"
    header_font_color: "#FFFF"
    header_text_alignment: center
    header_font_bold: true
    header_font_size: '12'
    rows_font_size: '12'
    show_row_numbers: false
    table_theme: white
    show_view_names: false
    size_to_fit: true
    truncate_text: true
    transpose: false
    fields: [stokke_pacing_looker_dtable.dim_term, stokke_pacing_looker_dtable.popup_term_metric, stokke_pacing_looker_dtable.flex_basic_metric_prior, stokke_pacing_looker_dtable.flex_basic_metric_delta_pct, stokke_pacing_looker_dtable.win_clicks, stokke_pacing_looker_dtable.win_spend, stokke_pacing_looker_dtable.win_sel_conversions, stokke_pacing_looker_dtable.win_sel_cpa, stokke_pacing_looker_dtable.win_roas]
    filters:
      stokke_pacing_looker_dtable.granularity: "Search Term"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    sorts: [stokke_pacing_looker_dtable.popup_term_metric desc]
    limit: 25
    truncate_column_names: false
    limit_displayed_rows: false
    series_cell_visualizations:
      stokke_pacing_looker_dtable.popup_term_metric:
        is_active: true
    note_state: collapsed
    note_display: below
    note_text: "This view applies to Search campaigns only. Performance Max has no keywords, search terms or match types. Query intent comes from centrally maintained rules: the account's Brand / Non-Brand mapping first, then a shared query-pattern dictionary for Local, Informational and Transactional. Anything unmatched is Other."
    listen:
      Match Type: stokke_pacing_looker_dtable.match_type_label
      Device: stokke_pacing_looker_dtable.device_label
      Ad Group: stokke_pacing_looker_dtable.ad_group
      Date Range: stokke_pacing_looker_dtable.scorecard_date_range
      Compare: stokke_pacing_looker_dtable.comparison_mode
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
      Term View By: stokke_pacing_looker_dtable.dim_term_selector
      Term Measure: stokke_pacing_looker_dtable.flex_basic_metric_selector
      Selected Conversion: stokke_pacing_looker_dtable.conversion_type_filter
    row: 48
    col: 0
    width: 24
    height: 8

  - name: Intent Measure
    type: filter
    tab_name: Campaign_Deep_Dive
    row: 56
    col: 0
    width: 12
    height: 1

  - name: Match Type Measure
    type: filter
    tab_name: Campaign_Deep_Dive
    row: 56
    col: 12
    width: 12
    height: 1

  - name: dd_intent
    title: "Query Intent Mix"
    tab_name: Campaign_Deep_Dive
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_bar
    series_colors:
      stokke_pacing_looker_dtable.popup_intent_metric: "#F39A72"
      stokke_pacing_looker_dtable.flex_basic_metric_prior: "#B9B0A9"
    note_text: "This view applies to Search campaigns only. Performance Max has no keywords, search terms or match types."
    note_display: hover
    note_state: collapsed
    fields: [stokke_pacing_looker_dtable.query_intent, stokke_pacing_looker_dtable.popup_intent_metric,
      stokke_pacing_looker_dtable.flex_basic_metric_prior]
    filters:
      stokke_pacing_looker_dtable.granularity: "Search Term"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    sorts: [stokke_pacing_looker_dtable.popup_intent_metric desc]
    limit: 10
    x_axis_gridlines: false
    y_axis_gridlines: true
    show_view_names: false
    stacking: ''
    show_value_labels: true
    legend_position: center
    listen:
      Match Type: stokke_pacing_looker_dtable.match_type_label
      Device: stokke_pacing_looker_dtable.device_label
      Ad Group: stokke_pacing_looker_dtable.ad_group
      Date Range: stokke_pacing_looker_dtable.scorecard_date_range
      Compare: stokke_pacing_looker_dtable.comparison_mode
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
      Intent Measure: stokke_pacing_looker_dtable.flex_basic_metric_selector
      Selected Conversion: stokke_pacing_looker_dtable.conversion_type_filter
    row: 57
    col: 0
    width: 12
    height: 7

  - name: dd_matchtype
    title: "Match Type Performance"
    tab_name: Campaign_Deep_Dive
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_column
    series_colors:
      stokke_pacing_looker_dtable.popup_matchtype_metric: "#F39A72"
      stokke_pacing_looker_dtable.flex_basic_metric_prior: "#B9B0A9"
    fields: [stokke_pacing_looker_dtable.match_type_label, stokke_pacing_looker_dtable.popup_matchtype_metric,
      stokke_pacing_looker_dtable.flex_basic_metric_prior]
    filters:
      stokke_pacing_looker_dtable.granularity: "Keyword"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    sorts: [stokke_pacing_looker_dtable.popup_matchtype_metric desc]
    limit: 10
    x_axis_gridlines: false
    y_axis_gridlines: true
    show_view_names: false
    stacking: ''
    show_value_labels: true
    legend_position: center
    note_state: collapsed
    note_display: below
    note_text: "Shopping and Performance Max campaigns have no match type; their keyword rows fall into 'Not applicable'."
    listen:
      Match Type: stokke_pacing_looker_dtable.match_type_label
      Device: stokke_pacing_looker_dtable.device_label
      Ad Group: stokke_pacing_looker_dtable.ad_group
      Date Range: stokke_pacing_looker_dtable.scorecard_date_range
      Compare: stokke_pacing_looker_dtable.comparison_mode
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
      Match Type Measure: stokke_pacing_looker_dtable.flex_basic_metric_selector
      Selected Conversion: stokke_pacing_looker_dtable.conversion_type_filter
    row: 57
    col: 12
    width: 12
    height: 7

  # ----------------------------------------------------- layer: coverage
  - name: dd_layer_coverage
    type: text
    tab_name: Campaign_Deep_Dive
    body_text: '<div style="display:flex;align-items:center;height:100%;"><div style="width:100%;box-sizing:border-box;background:#1E1E1E;border-radius:8px;padding:10px 18px;font-family:''Inter Tight'',Inter,''Helvetica Neue'',Arial,sans-serif;"><div style="font-size:15px;font-weight:600;letter-spacing:0.09em;text-transform:uppercase;color:#FFFFFF;text-align:center;">Coverage</div></div></div>'
    row: 64
    col: 0
    width: 24
    height: 2

  - name: Deep Coverage Highlight
    type: filter
    tab_name: Campaign_Deep_Dive
    row: 66
    col: 0
    width: 24
    height: 1

  - name: dd_coverage_trend
    title: "Search Coverage, Rank Loss And Budget Loss — Last 16 Weeks"
    tab_name: Campaign_Deep_Dive
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_line
    series_colors:
      stokke_pacing_looker_dtable.coverage_impression_share: "#7B5BE3"
      stokke_pacing_looker_dtable.coverage_lost_is_rank: "#D66BC9"
      stokke_pacing_looker_dtable.coverage_lost_is_budget: "#63D2D6"
      stokke_pacing_looker_dtable.click_share: "#7CD992"
    fields: [stokke_pacing_looker_dtable.week_start_date, stokke_pacing_looker_dtable.coverage_impression_share,
      stokke_pacing_looker_dtable.coverage_lost_is_rank,
      stokke_pacing_looker_dtable.coverage_lost_is_budget,
      stokke_pacing_looker_dtable.click_share]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_last_16_weeks: "Yes"
    sorts: [stokke_pacing_looker_dtable.week_start_date]
    limit: 20
    x_axis_gridlines: false
    y_axis_gridlines: true
    show_view_names: false
    show_value_labels: false
    point_style: circle
    interpolation: linear
    legend_position: center
    listen:
      Device: stokke_pacing_looker_dtable.device_label
      Ad Group: stokke_pacing_looker_dtable.ad_group
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
    row: 67
    col: 0
    width: 12
    height: 8

  - name: dd_coverage_table
    title: "Coverage By Ad Group"
    tab_name: Campaign_Deep_Dive
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_grid
    header_background_color: "#000"
    header_font_color: "#FFFF"
    header_text_alignment: center
    header_font_bold: true
    header_font_size: '12'
    rows_font_size: '12'
    show_row_numbers: false
    table_theme: white
    show_view_names: false
    size_to_fit: true
    truncate_text: true
    transpose: false
    fields: [stokke_pacing_looker_dtable.campaign, stokke_pacing_looker_dtable.ad_group, stokke_pacing_looker_dtable.popup_coverage_metric_deep, stokke_pacing_looker_dtable.coverage_metric_prior, stokke_pacing_looker_dtable.coverage_metric_delta_pct, stokke_pacing_looker_dtable.win_spend, stokke_pacing_looker_dtable.win_impressionshare]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    sorts: [stokke_pacing_looker_dtable.win_spend desc]
    limit: 25
    truncate_column_names: false
    limit_displayed_rows: false
    series_cell_visualizations:
      stokke_pacing_looker_dtable.popup_coverage_metric:
        is_active: true
    listen:
      Device: stokke_pacing_looker_dtable.device_label
      Ad Group: stokke_pacing_looker_dtable.ad_group
      Date Range: stokke_pacing_looker_dtable.scorecard_date_range
      Compare: stokke_pacing_looker_dtable.comparison_mode
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
      Deep Coverage Highlight: stokke_pacing_looker_dtable.coverage_metric_selector
      Selected Conversion: stokke_pacing_looker_dtable.conversion_type_filter
    row: 67
    col: 12
    width: 12
    height: 8

  # ------------------------------------- layer: where, how and what converts
  - name: dd_layer_where
    type: text
    tab_name: Campaign_Deep_Dive
    body_text: '<div style="display:flex;align-items:center;height:100%;"><div style="width:100%;box-sizing:border-box;background:#1E1E1E;border-radius:8px;padding:10px 18px;font-family:''Inter Tight'',Inter,''Helvetica Neue'',Arial,sans-serif;"><div style="font-size:15px;font-weight:600;letter-spacing:0.09em;text-transform:uppercase;color:#FFFFFF;text-align:center;">Where, how and what converts</div></div></div>'
    row: 75
    col: 0
    width: 24
    height: 2

  - name: Device Measure
    type: filter
    tab_name: Campaign_Deep_Dive
    row: 77
    col: 0
    width: 8
    height: 1

  - name: dd_device
    title: "Device Performance"
    tab_name: Campaign_Deep_Dive
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_grid
    header_background_color: "#000"
    header_font_color: "#FFFF"
    header_text_alignment: center
    header_font_bold: true
    header_font_size: '12'
    rows_font_size: '12'
    show_row_numbers: false
    table_theme: white
    show_view_names: false
    size_to_fit: true
    truncate_text: true
    transpose: false
    fields: [stokke_pacing_looker_dtable.device_label, stokke_pacing_looker_dtable.popup_device_metric, stokke_pacing_looker_dtable.flex_metric_prior, stokke_pacing_looker_dtable.flex_metric_delta_pct, stokke_pacing_looker_dtable.win_clicks, stokke_pacing_looker_dtable.win_spend, stokke_pacing_looker_dtable.win_sel_conversions, stokke_pacing_looker_dtable.win_sel_cpa]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    sorts: [stokke_pacing_looker_dtable.popup_device_metric desc]
    limit: 10
    truncate_column_names: false
    limit_displayed_rows: false
    series_cell_visualizations:
      stokke_pacing_looker_dtable.popup_device_metric:
        is_active: true
    listen:
      Device: stokke_pacing_looker_dtable.device_label
      Ad Group: stokke_pacing_looker_dtable.ad_group
      Date Range: stokke_pacing_looker_dtable.scorecard_date_range
      Compare: stokke_pacing_looker_dtable.comparison_mode
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
      Device Measure: stokke_pacing_looker_dtable.flex_metric_selector
      Selected Conversion: stokke_pacing_looker_dtable.conversion_type_filter
    row: 78
    col: 0
    width: 24
    height: 8

  - name: Brand Measure
    type: filter
    tab_name: Campaign_Deep_Dive
    row: 86
    col: 0
    width: 12
    height: 1

  - name: Conversion Type Measure
    type: filter
    tab_name: Campaign_Deep_Dive
    row: 86
    col: 12
    width: 12
    height: 1

  - name: dd_brand
    title: "Brand And Non-Brand Split"
    tab_name: Campaign_Deep_Dive
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_column
    series_colors:
      stokke_pacing_looker_dtable.popup_portfolio_metric: "#F39A72"
      stokke_pacing_looker_dtable.flex_metric_prior: "#B9B0A9"
    fields: [stokke_pacing_looker_dtable.brand_non_brand, stokke_pacing_looker_dtable.popup_portfolio_metric,
      stokke_pacing_looker_dtable.flex_metric_prior]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    sorts: [stokke_pacing_looker_dtable.popup_portfolio_metric desc]
    limit: 10
    x_axis_gridlines: false
    y_axis_gridlines: true
    show_view_names: false
    stacking: ''
    show_value_labels: true
    legend_position: center
    listen:
      Device: stokke_pacing_looker_dtable.device_label
      Ad Group: stokke_pacing_looker_dtable.ad_group
      Date Range: stokke_pacing_looker_dtable.scorecard_date_range
      Compare: stokke_pacing_looker_dtable.comparison_mode
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Campaign: stokke_pacing_looker_dtable.campaign
      Brand Measure: stokke_pacing_looker_dtable.flex_metric_selector
      Selected Conversion: stokke_pacing_looker_dtable.conversion_type_filter
    row: 87
    col: 0
    width: 12
    height: 7

  - name: dd_conversion_types
    title: "What Converts — By Conversion Type"
    tab_name: Campaign_Deep_Dive
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_grid
    header_background_color: "#000"
    header_font_color: "#FFFF"
    header_text_alignment: center
    header_font_bold: true
    header_font_size: '12'
    rows_font_size: '12'
    show_row_numbers: false
    table_theme: white
    show_view_names: false
    size_to_fit: true
    truncate_text: true
    transpose: false
    fields: [stokke_pacing_looker_dtable.conversion_type, stokke_pacing_looker_dtable.conversion_type_metric,
      stokke_pacing_looker_dtable.conversion_type_metric_prior, stokke_pacing_looker_dtable.conversion_type_metric_delta_pct]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
      stokke_pacing_looker_dtable.conversion_type: "-Static Metrics"
    sorts: [stokke_pacing_looker_dtable.conversion_type_metric desc]
    limit: 25
    truncate_column_names: false
    limit_displayed_rows: false
    series_cell_visualizations:
      stokke_pacing_looker_dtable.conversion_type_metric:
        is_active: true
    note_state: expanded
    note_display: below
    note_text: "Every conversion type the account reports is listed, not only the one chosen in Selected Conversion. Conversion counts and value are reported per conversion type; impressions, clicks and cost sit on the 'Static Metrics' rows, which this tile excludes. Cost-based measures are therefore blank here by design."
    listen:
      Device: stokke_pacing_looker_dtable.device_label
      Ad Group: stokke_pacing_looker_dtable.ad_group
      Date Range: stokke_pacing_looker_dtable.scorecard_date_range
      Compare: stokke_pacing_looker_dtable.comparison_mode
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
      Conversion Type Measure: stokke_pacing_looker_dtable.conversion_type_metric_selector
    row: 87
    col: 12
    width: 12
    height: 7

  - name: dd_footnote
    type: text
    tab_name: Campaign_Deep_Dive
    body_text: '<div style="border-top:1px solid #D7D2CE;padding-top:10px;font-family:''Inter Tight'',Inter,''Helvetica Neue'',Arial,sans-serif;font-size:12px;color:#534F4B;"><b>Not modelled from this source.</b> Auction insights (competitor impression share, overlap rate, position above rate, outranking share), landing pages and page speed, audiences, ad creative and ad strength, quality score, and top-of-page / absolute-top rates. None of these have a column in Stokke_Pacing_Looker_dtable; each needs its own fact table before the matching prototype tile can be built.</div>'
    row: 94
    col: 0
    width: 24
    height: 3

  - name: ov_coverage_note
    type: text
    tab_name: Performance_Overview
    body_text: '<div style="display:flex;align-items:center;gap:7px;height:100%;font-family:''Inter Tight'',Inter,''Helvetica Neue'',Arial,sans-serif;"><span style="font-size:15px;line-height:1;color:#1E1E1E;">&#9432;</span><span style="font-size:12.5px;font-weight:600;color:#1E1E1E;">Last 16 weeks, all campaigns in scope. Top 5 charted by the selected metric, top 25 listed by spend.</span></div>'
    row: 52
    col: 0
    width: 24
    height: 1
