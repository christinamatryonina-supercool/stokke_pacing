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

- dashboard: search_dashboard_v2
  title: "Stokke · Search Dashboard v2 (Lookalike)"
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
    title: "Date range"
    type: field_filter
    default_value: 28 days
    allow_multiple_values: true
    required: false
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.date_date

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
      display: inline

  - name: Publisher
    title: "Publisher"
    type: field_filter
    default_value: ''
    allow_multiple_values: true
    required: false
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.publisher
    ui_config:
      display: inline

  - name: Account
    title: "Account"
    type: field_filter
    default_value: ''
    allow_multiple_values: true
    required: false
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.account
    ui_config:
      display: inline

  - name: Campaign Type
    title: "Campaign type"
    type: field_filter
    default_value: ''
    allow_multiple_values: true
    required: false
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.channel
    ui_config:
      display: inline

  - name: Brand
    title: "Brand / Non-Brand"
    type: field_filter
    default_value: ''
    allow_multiple_values: true
    required: false
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.brand_non_brand
    ui_config:
      display: inline

  - name: Campaign
    title: "Campaign"
    type: field_filter
    default_value: ''
    allow_multiple_values: true
    required: false
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: [Account, Campaign Type]
    field: stokke_pacing_looker_dtable.campaign
    ui_config:
      display: inline

  # --------------------------------------------------------------- view controls
  # Performance Overview

  # An empty title fell back to the filter's own name, so the control read
  # "Metric Set" twice over — once here and again in the heading above it.
  # This says what to do with it instead.
  - name: Metric Set
    title: "Select one option"
    type: field_filter
    default_value: core
    allow_multiple_values: false
    required: false
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.metric_set_selector
    ui_config:
      type: button_group
      display: overflow

  - name: Trend Metric
    title: "Metric"
    type: field_filter
    default_value: spend
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.trend_metric_selector
    ui_config:
      type: dropdown_menu
      display: overflow

  - name: Trend Paired With
    title: "Paired with"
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
      display: overflow

  - name: Trend Grain
    title: "Grain"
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
      display: overflow

  - name: Portfolio Compare By
    title: "Compare by"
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
      display: overflow

  - name: Portfolio Measure
    title: "Measure"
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
      display: overflow

  - name: Coverage Metric
    title: "Coverage metric"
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
      display: overflow

  # Performance Pacing

  - name: Comparison Window
    title: "Comparison window"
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

  - name: Cumulative Metric
    title: "Cumulative metric"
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

  - name: Efficiency Metric
    title: "Efficiency metric"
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
    title: "Measure"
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
    title: "Grain"
    type: field_filter
    default_value: week
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.longrun_grain
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Longer Run Metric
    title: "Metric"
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
    title: "Paired with"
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

  # Campaign Deep Dive

  - name: Deep Trend Metric
    title: "Metric"
    type: field_filter
    default_value: spend
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.trend_metric_selector
    ui_config:
      type: dropdown_menu
      display: overflow

  - name: Deep Trend Paired With
    title: "Paired with"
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
      display: overflow

  - name: Deep Trend Grain
    title: "Grain"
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
      display: overflow

  - name: Ad Group Measure
    title: "Measure"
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
      display: overflow

  - name: Keyword View By
    title: "View by"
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
      display: overflow

  - name: Keyword Measure
    title: "Measure"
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
      display: overflow

  - name: Term View By
    title: "View by"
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
      display: overflow

  - name: Term Measure
    title: "Measure"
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
      display: overflow

  - name: Intent Measure
    title: "Measure"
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
      display: overflow

  - name: Match Type Measure
    title: "Measure"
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
      display: overflow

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
      display: overflow

  - name: Device Measure
    title: "Measure"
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
      display: overflow

  - name: Brand Measure
    title: "Measure"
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
      display: overflow

  - name: Conversion Type Measure
    title: "Measure"
    type: field_filter
    default_value: conversions
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.flex_basic_metric_selector
    ui_config:
      type: dropdown_menu
      display: overflow

  # ===========================================================================
  # Elements
  # ===========================================================================
  elements:

  # ===========================================================================
  # TAB 1 — Performance Overview
  # ===========================================================================

  - name: ov_vhead
    type: text
    tab_name: Performance_Overview
    # This tile and the caption beside it are the same height and both centre
    # their content, so the two sit on one line by construction. Earlier
    # attempts shifted the title with a negative margin instead, which Looker
    # clipped at the tile edge and hid the title outright.
    body_text: '<div style="display:flex;align-items:center;height:100%;font-family:''Inter Tight'',Inter,Roboto,Arial,sans-serif;"><span style="font-size:22px;font-weight:600;color:#1E1E1E;letter-spacing:-0.01em;">Performance Overview</span></div>'
    row: 0
    col: 0
    width: 24
    height: 2

  - name: ov_period
    tab_name: Performance_Overview
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: single_value
    fields: [stokke_pacing_looker_dtable.cmp_window_caption_overview]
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
    row: 2
    col: 0
    width: 24
    height: 1

  - name: ov_sect_snapshot
    type: text
    tab_name: Performance_Overview
    body_text: '<div style="display:flex;align-items:center;height:100%;"><span style="font-family:''Inter Tight'',Inter,Roboto,Arial,sans-serif;font-size:13.5px;font-weight:600;color:#1E1E1E;">Performance snapshot</span></div>'
    row: 3
    col: 0
    width: 24
    height: 1

  - name: Metric Set
    type: filter
    tab_name: Performance_Overview
    row: 4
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
    row: 5
    col: 0
    width: 4
    height: 4

  - name: ov_kpi_2
    title: ''
    tab_name: Performance_Overview
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: single_value
    fields: [stokke_pacing_looker_dtable.popup_kpi_2, stokke_pacing_looker_dtable.kpi_2_prior,
      stokke_pacing_looker_dtable.kpi_2_delta_pct]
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
    row: 5
    col: 4
    width: 4
    height: 4

  - name: ov_kpi_3
    title: ''
    tab_name: Performance_Overview
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: single_value
    fields: [stokke_pacing_looker_dtable.popup_kpi_3, stokke_pacing_looker_dtable.kpi_3_prior,
      stokke_pacing_looker_dtable.kpi_3_delta_pct]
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
    row: 5
    col: 8
    width: 4
    height: 4

  - name: ov_kpi_4
    title: ''
    tab_name: Performance_Overview
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: single_value
    fields: [stokke_pacing_looker_dtable.popup_kpi_4, stokke_pacing_looker_dtable.kpi_4_prior,
      stokke_pacing_looker_dtable.kpi_4_delta_pct]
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
    row: 5
    col: 12
    width: 4
    height: 4

  - name: ov_kpi_5
    title: ''
    tab_name: Performance_Overview
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: single_value
    fields: [stokke_pacing_looker_dtable.popup_kpi_5, stokke_pacing_looker_dtable.kpi_5_prior,
      stokke_pacing_looker_dtable.kpi_5_delta_pct]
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
    row: 5
    col: 16
    width: 4
    height: 4

  - name: ov_kpi_6
    title: ''
    tab_name: Performance_Overview
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: single_value
    fields: [stokke_pacing_looker_dtable.popup_kpi_6, stokke_pacing_looker_dtable.kpi_6_prior,
      stokke_pacing_looker_dtable.kpi_6_delta_pct]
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
    row: 5
    col: 20
    width: 4
    height: 4

  # --------------------------------------------------------- recent trend
  - name: Trend Metric
    type: filter
    tab_name: Performance_Overview
    row: 11
    col: 0
    width: 8
    height: 1

  - name: Trend Paired With
    type: filter
    tab_name: Performance_Overview
    row: 11
    col: 8
    width: 8
    height: 1

  - name: Trend Grain
    type: filter
    tab_name: Performance_Overview
    row: 11
    col: 16
    width: 8
    height: 1

  - name: ov_sect_trend
    type: text
    tab_name: Performance_Overview
    body_text: '<div style="display:flex;flex-direction:column;justify-content:center;height:100%;font-family:''Inter Tight'',Inter,Roboto,Arial,sans-serif;"><span style="font-size:13.5px;font-weight:600;color:#1E1E1E;">Recent performance trend</span><span style="font-size:11.5px;color:#716B65;margin-top:3px;">How did performance move over the selected period?</span></div>'
    row: 9
    col: 0
    width: 24
    height: 2

  - name: ov_trend
    title: "Recent performance trend"
    tab_name: Performance_Overview
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_column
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
    series_types:
      stokke_pacing_looker_dtable.trend_paired_current: line
      stokke_pacing_looker_dtable.trend_paired_prior: line
    series_colors:
      stokke_pacing_looker_dtable.popup_trend_metric: "#EC5829"
      stokke_pacing_looker_dtable.trend_metric_prior: "#D7D2CE"
      stokke_pacing_looker_dtable.trend_paired_current: "#1E1E1E"
      stokke_pacing_looker_dtable.trend_paired_prior: "#C3BCB5"
    y_axes: [{label: '', orientation: left, series: [{axisId: stokke_pacing_looker_dtable.popup_trend_metric,
            id: stokke_pacing_looker_dtable.popup_trend_metric, name: Bars}, {axisId: stokke_pacing_looker_dtable.trend_metric_prior,
            id: stokke_pacing_looker_dtable.trend_metric_prior, name: Bars comparison}],
        showLabels: true, showValues: true, unpinAxis: false, tickDensity: default,
        tickDensityCustom: 5, type: linear}, {label: '', orientation: right, series: [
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
    row: 12
    col: 0
    width: 24
    height: 8

  # ----------------------------------------------------------- portfolio
  - name: Portfolio Compare By
    type: filter
    tab_name: Performance_Overview
    row: 22
    col: 0
    width: 12
    height: 1

  - name: Portfolio Measure
    type: filter
    tab_name: Performance_Overview
    row: 22
    col: 12
    width: 12
    height: 1

  - name: ov_trend_note
    type: text
    tab_name: Performance_Overview
    body_text: '<div style="display:flex;align-items:center;height:100%;font-family:''Inter Tight'',Inter,Roboto,Arial,sans-serif;font-size:11px;color:#716B65;">Previous period aligned by position. Select a bar for drill actions.</div>'
    row: 20
    col: 0
    width: 24
    height: 1

  - name: ov_sect_portfolio
    type: text
    tab_name: Performance_Overview
    body_text: '<div style="display:flex;align-items:center;height:100%;"><span style="font-family:''Inter Tight'',Inter,Roboto,Arial,sans-serif;font-size:13.5px;font-weight:600;color:#1E1E1E;">Portfolio performance</span></div>'
    row: 21
    col: 0
    width: 24
    height: 1

  - name: ov_portfolio_chart
    title: "Portfolio performance — current vs comparison"
    tab_name: Performance_Overview
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_column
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
    series_colors:
      stokke_pacing_looker_dtable.popup_portfolio_metric: "#EC5829"
      stokke_pacing_looker_dtable.flex_metric_prior: "#D7D2CE"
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
    row: 23
    col: 0
    width: 24
    height: 7

  - name: ov_portfolio_table
    title: "Portfolio performance"
    tab_name: Performance_Overview
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_grid
    fields: [stokke_pacing_looker_dtable.dim_adgroup, stokke_pacing_looker_dtable.popup_portfolio_metric,
      stokke_pacing_looker_dtable.flex_metric_prior, stokke_pacing_looker_dtable.flex_metric_delta_pct, stokke_pacing_looker_dtable.flex_metric_change,
      stokke_pacing_looker_dtable.win_spend, stokke_pacing_looker_dtable.win_clicks,
      stokke_pacing_looker_dtable.win_conversions, stokke_pacing_looker_dtable.win_cpa,
      stokke_pacing_looker_dtable.win_roas, stokke_pacing_looker_dtable.win_impressionshare]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    sorts: [stokke_pacing_looker_dtable.popup_portfolio_metric desc]
    limit: 25
    show_view_names: false
    show_row_numbers: false
    truncate_column_names: false
    table_theme: white
    limit_displayed_rows: false
    series_cell_visualizations:
      stokke_pacing_looker_dtable.popup_portfolio_metric:
        is_active: true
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
    row: 30
    col: 0
    width: 24
    height: 8

  # ------------------------------------------------- coverage and competition
  - name: Coverage Metric
    type: filter
    tab_name: Performance_Overview
    row: 40
    col: 0
    width: 24
    height: 1

  - name: ov_sect_coverage
    type: text
    tab_name: Performance_Overview
    body_text: '<div style="display:flex;flex-direction:column;justify-content:center;height:100%;font-family:''Inter Tight'',Inter,Roboto,Arial,sans-serif;"><span style="font-size:13.5px;font-weight:600;color:#1E1E1E;">Search coverage and competition</span><span style="font-size:11.5px;color:#716B65;margin-top:3px;">How much eligible demand are we capturing, and how are competitors positioned?</span></div>'
    row: 38
    col: 0
    width: 24
    height: 2

  - name: ov_coverage_trend
    title: "Coverage, last 16 weeks"
    tab_name: Performance_Overview
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_line
    fields: [stokke_pacing_looker_dtable.week_start_date, stokke_pacing_looker_dtable.coverage_metric_plain]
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
    series_colors:
      stokke_pacing_looker_dtable.coverage_metric_plain: "#EC5829"
    listen:
      Coverage Metric: stokke_pacing_looker_dtable.coverage_metric_selector
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
    row: 41
    col: 0
    width: 11
    height: 8

  - name: ov_coverage_table
    title: "Coverage by campaign"
    tab_name: Performance_Overview
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_grid
    fields: [stokke_pacing_looker_dtable.campaign, stokke_pacing_looker_dtable.popup_coverage_metric,
      stokke_pacing_looker_dtable.coverage_metric_prior, stokke_pacing_looker_dtable.coverage_metric_delta_pct, stokke_pacing_looker_dtable.coverage_metric_change,
      stokke_pacing_looker_dtable.win_impressionshare, stokke_pacing_looker_dtable.win_spend,
      stokke_pacing_looker_dtable.win_conversions]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    sorts: [stokke_pacing_looker_dtable.win_spend desc]
    limit: 25
    show_view_names: false
    show_row_numbers: false
    truncate_column_names: false
    table_theme: white
    limit_displayed_rows: false
    series_cell_visualizations:
      stokke_pacing_looker_dtable.popup_coverage_metric:
        is_active: true
    listen:
      Date Range: stokke_pacing_looker_dtable.scorecard_date_range
      Compare: stokke_pacing_looker_dtable.comparison_mode
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
      Coverage Metric: stokke_pacing_looker_dtable.coverage_metric_selector
    row: 41
    col: 11
    width: 13
    height: 8

  # ===========================================================================
  # TAB 2 — Performance Pacing
  # ===========================================================================

  - name: pc_logo
    type: text
    tab_name: Performance_Pacing
    body_text: '<div style="display:flex;align-items:center;justify-content:center;height:100%;background:#1E1E1E;border-radius:8px 0 0 8px;"><img src="https://usercentrics.com/wp-content/uploads/2020/04/Dept.svg?v=efb74c10d9daf4c6" style="height:34px;filter:brightness(0) invert(1);" /></div>'
    row: 0
    col: 0
    width: 4
    height: 3

  - name: pc_header
    type: text
    tab_name: Performance_Pacing
    body_text: '<div style="display:flex;align-items:center;gap:18px;height:100%;padding:0 20px;background:#1E1E1E;border-radius:0 8px 8px 0;"><span style="font-family:''Inter Tight'',Inter,Roboto,Arial,sans-serif;font-size:14px;color:#D7D2CE;">Paid Search Reporting Suite</span><span style="margin-left:auto;font-family:''Inter Tight'',Inter,Roboto,Arial,sans-serif;font-size:12px;color:#C3BCB5;border:1px solid #534F4B;border-radius:999px;padding:2px 10px;">Window set on this page</span></div>'
    row: 0
    col: 4
    width: 20
    height: 3

  - name: pc_vhead
    type: text
    tab_name: Performance_Pacing
    body_text: '<div style="font-family:''Inter Tight'',Inter,Roboto,Arial,sans-serif;padding:4px 0;"><div style="font-size:22px;font-weight:600;color:#1E1E1E;letter-spacing:-0.01em;">Performance Pacing</div><div style="font-size:12.5px;color:#716B65;margin-top:2px;">Is Paid Search performance increasing, decreasing or holding across meaningful comparison windows? Every tile on this page except the longer-run trend uses the <b>Comparison window</b> below, anchored on the latest date in the data — the dashboard date range does not apply here.</div></div>'
    row: 3
    col: 0
    width: 24
    height: 2

  - name: Comparison Window
    type: filter
    tab_name: Performance_Pacing
    row: 5
    col: 0
    width: 6
    height: 1

  - name: pc_window_caption
    title: "Current window vs comparison window"
    tab_name: Performance_Pacing
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: single_value
    fields: [stokke_pacing_looker_dtable.cmp_window_caption]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    limit: 1
    show_single_value_title: true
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
    width: 24
    height: 2

  - name: pc_kpi_spend
    tab_name: Performance_Pacing
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: single_value
    fields: [stokke_pacing_looker_dtable.win_spend, stokke_pacing_looker_dtable.win_spend_prior]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    limit: 1
    show_single_value_title: true
    show_comparison: true
    comparison_type: change
    show_comparison_label: true
    comparison_label: "vs comparison window"
    series_colors:
      stokke_pacing_looker_dtable.win_spend: "#EC5829"
    listen:
      Comparison Window: stokke_pacing_looker_dtable.comparison_window
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
    row: 8
    col: 0
    width: 4
    height: 4

  - name: pc_kpi_clicks
    tab_name: Performance_Pacing
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: single_value
    fields: [stokke_pacing_looker_dtable.win_clicks, stokke_pacing_looker_dtable.win_clicks_prior]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    limit: 1
    show_single_value_title: true
    show_comparison: true
    comparison_type: change
    show_comparison_label: true
    comparison_label: "vs comparison window"
    series_colors:
      stokke_pacing_looker_dtable.win_clicks: "#EC5829"
    listen:
      Comparison Window: stokke_pacing_looker_dtable.comparison_window
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
    row: 8
    col: 4
    width: 4
    height: 4

  - name: pc_kpi_conversions
    tab_name: Performance_Pacing
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: single_value
    fields: [stokke_pacing_looker_dtable.win_conversions, stokke_pacing_looker_dtable.win_conversions_prior]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    limit: 1
    show_single_value_title: true
    show_comparison: true
    comparison_type: change
    show_comparison_label: true
    comparison_label: "vs comparison window"
    series_colors:
      stokke_pacing_looker_dtable.win_conversions: "#EC5829"
    listen:
      Comparison Window: stokke_pacing_looker_dtable.comparison_window
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
    row: 8
    col: 8
    width: 4
    height: 4

  - name: pc_kpi_cpa
    tab_name: Performance_Pacing
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: single_value
    fields: [stokke_pacing_looker_dtable.win_cpa, stokke_pacing_looker_dtable.win_cpa_prior]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    limit: 1
    show_single_value_title: true
    show_comparison: true
    comparison_type: change
    comparison_reverse_colors: true
    show_comparison_label: true
    comparison_label: "vs comparison window"
    series_colors:
      stokke_pacing_looker_dtable.win_cpa: "#EC5829"
    listen:
      Comparison Window: stokke_pacing_looker_dtable.comparison_window
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
    row: 8
    col: 12
    width: 4
    height: 4

  - name: pc_kpi_roas
    tab_name: Performance_Pacing
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: single_value
    fields: [stokke_pacing_looker_dtable.win_roas, stokke_pacing_looker_dtable.win_roas_prior]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    limit: 1
    show_single_value_title: true
    show_comparison: true
    comparison_type: change
    show_comparison_label: true
    comparison_label: "vs comparison window"
    series_colors:
      stokke_pacing_looker_dtable.win_roas: "#EC5829"
    listen:
      Comparison Window: stokke_pacing_looker_dtable.comparison_window
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
    row: 8
    col: 16
    width: 4
    height: 4

  - name: pc_kpi_is
    tab_name: Performance_Pacing
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: single_value
    fields: [stokke_pacing_looker_dtable.win_impressionshare, stokke_pacing_looker_dtable.win_impressionshare_prior]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    limit: 1
    show_single_value_title: true
    show_comparison: true
    comparison_type: change
    show_comparison_label: true
    comparison_label: "vs comparison window"
    series_colors:
      stokke_pacing_looker_dtable.win_impressionshare: "#EC5829"
    listen:
      Comparison Window: stokke_pacing_looker_dtable.comparison_window
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
    row: 8
    col: 20
    width: 4
    height: 4

  - name: Cumulative Metric
    type: filter
    tab_name: Performance_Pacing
    row: 12
    col: 0
    width: 6
    height: 1

  - name: Efficiency Metric
    type: filter
    tab_name: Performance_Pacing
    row: 12
    col: 6
    width: 6
    height: 1

  # The prototype draws a running total across the window and lays the two
  # windows on top of each other by day position. Same thing here: day of
  # window on x, window pivoted, and a running_total table calculation for the
  # cumulative line. `plain_metric` is correct on these two tiles even though
  # they compare windows — the pivot, not a measure filter, splits the series,
  # and `in_cmp_scope` already limits the rows to the two windows.
  - name: pc_cumulative
    title: "Cumulative, current vs comparison window"
    tab_name: Performance_Pacing
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_line
    fields: [stokke_pacing_looker_dtable.cmp_day_index, stokke_pacing_looker_dtable.cmp_window_label,
      stokke_pacing_looker_dtable.plain_metric]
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
      expression: "running_total(${stokke_pacing_looker_dtable.plain_metric})"
      value_format_name: decimal_0
      _kind_hint: measure
      _type_hint: number
    hidden_fields: [stokke_pacing_looker_dtable.plain_metric]
    x_axis_gridlines: false
    y_axis_gridlines: true
    show_view_names: false
    show_value_labels: false
    point_style: none
    interpolation: linear
    legend_position: center
    series_colors:
      Current - cumulative: "#EC5829"
      Comparison - cumulative: "#C3BCB5"
    listen:
      Comparison Window: stokke_pacing_looker_dtable.comparison_window
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
      Cumulative Metric: stokke_pacing_looker_dtable.plain_metric_selector
    row: 13
    col: 0
    width: 12
    height: 8

  - name: pc_efficiency
    title: "Efficiency by day of window"
    tab_name: Performance_Pacing
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_line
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
    series_colors:
      Current - stokke_pacing_looker_dtable.plain_paired_metric: "#EC5829"
      Comparison - stokke_pacing_looker_dtable.plain_paired_metric: "#C3BCB5"
    listen:
      Comparison Window: stokke_pacing_looker_dtable.comparison_window
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
      Efficiency Metric: stokke_pacing_looker_dtable.plain_paired_metric_selector
    row: 13
    col: 12
    width: 12
    height: 8

  - name: pc_sect_change
    type: text
    tab_name: Performance_Pacing
    body_text: '<div style="display:flex;align-items:baseline;gap:10px;height:100%;border-top:1px solid #D7D2CE;padding-top:8px;"><span style="font-family:''Inter Tight'',Inter,Roboto,Arial,sans-serif;font-size:12px;font-weight:600;letter-spacing:.02em;color:#534F4B;text-transform:uppercase;">Performance change</span><span style="font-family:''Inter Tight'',Inter,Roboto,Arial,sans-serif;font-size:12px;color:#716B65;">Which segments moved the selected measure the most? Ranked by absolute change, with spend and clicks for context.</span></div>'
    row: 21
    col: 0
    width: 24
    height: 1

  - name: Change Breakdown
    type: filter
    tab_name: Performance_Pacing
    row: 22
    col: 0
    width: 6
    height: 1

  - name: Change Measure
    type: filter
    tab_name: Performance_Pacing
    row: 22
    col: 6
    width: 6
    height: 1

  - name: pc_change_table
    title: "Performance change by breakdown"
    tab_name: Performance_Pacing
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_grid
    fields: [stokke_pacing_looker_dtable.dim_adgroup, stokke_pacing_looker_dtable.popup_pacing_metric,
      stokke_pacing_looker_dtable.flex_metric_prior, stokke_pacing_looker_dtable.flex_metric_delta_abs,
      stokke_pacing_looker_dtable.flex_metric_delta_pct, stokke_pacing_looker_dtable.win_spend,
      stokke_pacing_looker_dtable.win_clicks]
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
    show_view_names: false
    show_row_numbers: false
    truncate_column_names: false
    table_theme: white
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
    row: 23
    col: 0
    width: 24
    height: 9

  - name: pc_sect_longrun
    type: text
    tab_name: Performance_Pacing
    body_text: '<div style="display:flex;align-items:baseline;gap:10px;height:100%;border-top:1px solid #D7D2CE;padding-top:8px;"><span style="font-family:''Inter Tight'',Inter,Roboto,Arial,sans-serif;font-size:12px;font-weight:600;letter-spacing:.02em;color:#534F4B;text-transform:uppercase;">Longer-run trend</span><span style="font-family:''Inter Tight'',Inter,Roboto,Arial,sans-serif;font-size:12px;color:#716B65;">Where does the current window sit in the longer run? 26 complete weeks, or 20 months with the current month partial. Independent of the comparison window above.</span></div>'
    row: 32
    col: 0
    width: 24
    height: 1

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
    title: "Longer-run trend"
    tab_name: Performance_Pacing
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_column
    fields: [stokke_pacing_looker_dtable.longrun_bucket, stokke_pacing_looker_dtable.popup_longrun_metric,
      stokke_pacing_looker_dtable.plain_paired_metric]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_longrun_window: "Yes"
    sorts: [stokke_pacing_looker_dtable.longrun_bucket]
    limit: 30
    x_axis_gridlines: false
    y_axis_gridlines: true
    show_view_names: false
    stacking: ''
    show_value_labels: false
    legend_position: center
    point_style: none
    interpolation: linear
    series_types:
      stokke_pacing_looker_dtable.plain_paired_metric: line
    series_colors:
      stokke_pacing_looker_dtable.popup_longrun_metric: "#EC5829"
      stokke_pacing_looker_dtable.plain_paired_metric: "#1E1E1E"
    y_axes: [{label: '', orientation: left, series: [{axisId: stokke_pacing_looker_dtable.popup_longrun_metric,
            id: stokke_pacing_looker_dtable.popup_longrun_metric, name: Bars}], showLabels: true,
        showValues: true, unpinAxis: false, tickDensity: default, tickDensityCustom: 5,
        type: linear}, {label: '', orientation: right, series: [{axisId: stokke_pacing_looker_dtable.plain_paired_metric,
            id: stokke_pacing_looker_dtable.plain_paired_metric, name: Line}], showLabels: true,
        showValues: true, unpinAxis: false, tickDensity: default, tickDensityCustom: 5,
        type: linear}]
    listen:
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
      Longer Run Grain: stokke_pacing_looker_dtable.longrun_grain
      Longer Run Metric: stokke_pacing_looker_dtable.plain_metric_selector
      Longer Run Paired With: stokke_pacing_looker_dtable.plain_paired_metric_selector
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
    body_text: '<div style="display:flex;align-items:center;justify-content:center;height:100%;background:#1E1E1E;border-radius:8px 0 0 8px;"><img src="https://usercentrics.com/wp-content/uploads/2020/04/Dept.svg?v=efb74c10d9daf4c6" style="height:34px;filter:brightness(0) invert(1);" /></div>'
    row: 0
    col: 0
    width: 4
    height: 3

  - name: dd_header
    type: text
    tab_name: Campaign_Deep_Dive
    body_text: '<div style="display:flex;align-items:center;gap:18px;height:100%;padding:0 20px;background:#1E1E1E;border-radius:0 8px 8px 0;"><span style="font-family:''Inter Tight'',Inter,Roboto,Arial,sans-serif;font-size:14px;color:#D7D2CE;">Paid Search Reporting Suite</span><span style="margin-left:auto;font-family:''Inter Tight'',Inter,Roboto,Arial,sans-serif;font-size:12px;color:#C3BCB5;border:1px solid #534F4B;border-radius:999px;padding:2px 10px;">Set the Campaign filter to diagnose one campaign</span></div>'
    row: 0
    col: 4
    width: 20
    height: 3

  - name: dd_vhead
    type: text
    tab_name: Campaign_Deep_Dive
    body_text: '<div style="font-family:''Inter Tight'',Inter,Roboto,Arial,sans-serif;padding:4px 0;"><div style="font-size:22px;font-weight:600;color:#1E1E1E;letter-spacing:-0.01em;">Campaign Deep Dive</div><div style="font-size:12.5px;color:#716B65;margin-top:2px;">What is driving the campaign result? Structure and queries first, then coverage, then where and how it converts. Every table compares the selected date range against the window chosen in <b>Compare</b>.</div></div>'
    row: 3
    col: 0
    width: 24
    height: 2

  - name: dd_context
    title: "Campaigns in scope"
    tab_name: Campaign_Deep_Dive
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_grid
    fields: [stokke_pacing_looker_dtable.campaign, stokke_pacing_looker_dtable.channel,
      stokke_pacing_looker_dtable.publisher, stokke_pacing_looker_dtable.win_spend,
      stokke_pacing_looker_dtable.win_clicks, stokke_pacing_looker_dtable.win_conversions,
      stokke_pacing_looker_dtable.win_cpa, stokke_pacing_looker_dtable.win_roas,
      stokke_pacing_looker_dtable.win_impressionshare, stokke_pacing_looker_dtable.win_spend_delta_pct]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    sorts: [stokke_pacing_looker_dtable.win_spend desc]
    limit: 40
    show_view_names: false
    show_row_numbers: false
    truncate_column_names: false
    table_theme: white
    limit_displayed_rows: false
    series_cell_visualizations:
      stokke_pacing_looker_dtable.win_spend:
        is_active: true
    listen:
      Date Range: stokke_pacing_looker_dtable.scorecard_date_range
      Compare: stokke_pacing_looker_dtable.comparison_mode
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
    row: 5
    col: 0
    width: 24
    height: 7

  - name: Deep Trend Metric
    type: filter
    tab_name: Campaign_Deep_Dive
    row: 12
    col: 0
    width: 8
    height: 1

  - name: Deep Trend Paired With
    type: filter
    tab_name: Campaign_Deep_Dive
    row: 12
    col: 8
    width: 8
    height: 1

  - name: Deep Trend Grain
    type: filter
    tab_name: Campaign_Deep_Dive
    row: 12
    col: 16
    width: 8
    height: 1

  - name: dd_trend
    title: "Campaign performance trend — when did the result change?"
    tab_name: Campaign_Deep_Dive
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_column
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
    series_types:
      stokke_pacing_looker_dtable.trend_paired_current: line
      stokke_pacing_looker_dtable.trend_paired_prior: line
    series_colors:
      stokke_pacing_looker_dtable.popup_trend_metric: "#EC5829"
      stokke_pacing_looker_dtable.trend_metric_prior: "#D7D2CE"
      stokke_pacing_looker_dtable.trend_paired_current: "#1E1E1E"
      stokke_pacing_looker_dtable.trend_paired_prior: "#C3BCB5"
    y_axes: [{label: '', orientation: left, series: [{axisId: stokke_pacing_looker_dtable.popup_trend_metric,
            id: stokke_pacing_looker_dtable.popup_trend_metric, name: Bars}, {axisId: stokke_pacing_looker_dtable.trend_metric_prior,
            id: stokke_pacing_looker_dtable.trend_metric_prior, name: Bars comparison}],
        showLabels: true, showValues: true, unpinAxis: false, tickDensity: default,
        tickDensityCustom: 5, type: linear}, {label: '', orientation: right, series: [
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
      Deep Trend Metric: stokke_pacing_looker_dtable.trend_metric_selector
      Deep Trend Paired With: stokke_pacing_looker_dtable.trend_paired_selector
      Deep Trend Grain: stokke_pacing_looker_dtable.date_granularity
    row: 13
    col: 0
    width: 24
    height: 8

  # ------------------------------------------------- layer: structure & queries
  - name: dd_layer_structure
    type: text
    tab_name: Campaign_Deep_Dive
    body_text: '<div style="border-top:1px solid #D7D2CE;padding-top:10px;font-family:''Inter Tight'',Inter,Roboto,Arial,sans-serif;"><div style="font-size:15px;font-weight:600;color:#1E1E1E;">Structure and queries</div><div style="font-size:12px;color:#716B65;">Ad groups, keywords, match type, search terms and query intent. Keyword and search term tiles read their own grain of the source table.</div></div>'
    row: 21
    col: 0
    width: 24
    height: 2

  - name: Ad Group Measure
    type: filter
    tab_name: Campaign_Deep_Dive
    row: 23
    col: 0
    width: 24
    height: 1

  - name: dd_adgroups
    title: "Ad group performance — which ad groups carry the result and the change?"
    tab_name: Campaign_Deep_Dive
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_grid
    fields: [stokke_pacing_looker_dtable.campaign, stokke_pacing_looker_dtable.ad_group,
      stokke_pacing_looker_dtable.popup_adgroup_metric, stokke_pacing_looker_dtable.flex_metric_prior,
      stokke_pacing_looker_dtable.flex_metric_delta_pct, stokke_pacing_looker_dtable.win_spend,
      stokke_pacing_looker_dtable.win_clicks, stokke_pacing_looker_dtable.win_conversions,
      stokke_pacing_looker_dtable.win_cpa, stokke_pacing_looker_dtable.win_roas,
      stokke_pacing_looker_dtable.win_impressionshare]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    sorts: [stokke_pacing_looker_dtable.popup_adgroup_metric desc]
    limit: 25
    show_view_names: false
    show_row_numbers: false
    truncate_column_names: false
    table_theme: white
    limit_displayed_rows: false
    series_cell_visualizations:
      stokke_pacing_looker_dtable.popup_adgroup_metric:
        is_active: true
    listen:
      Date Range: stokke_pacing_looker_dtable.scorecard_date_range
      Compare: stokke_pacing_looker_dtable.comparison_mode
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
      Ad Group Measure: stokke_pacing_looker_dtable.flex_metric_selector
    row: 24
    col: 0
    width: 24
    height: 8

  - name: Keyword View By
    type: filter
    tab_name: Campaign_Deep_Dive
    row: 32
    col: 0
    width: 12
    height: 1

  - name: Keyword Measure
    type: filter
    tab_name: Campaign_Deep_Dive
    row: 32
    col: 12
    width: 12
    height: 1

  - name: dd_keywords
    title: "Keyword performance — which keywords and match types drive the result?"
    tab_name: Campaign_Deep_Dive
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_grid
    fields: [stokke_pacing_looker_dtable.dim_keyword, stokke_pacing_looker_dtable.popup_keyword_metric,
      stokke_pacing_looker_dtable.flex_basic_metric_prior, stokke_pacing_looker_dtable.flex_basic_metric_delta_pct,
      stokke_pacing_looker_dtable.win_spend, stokke_pacing_looker_dtable.win_clicks,
      stokke_pacing_looker_dtable.win_conversions, stokke_pacing_looker_dtable.win_cpa,
      stokke_pacing_looker_dtable.win_roas]
    filters:
      stokke_pacing_looker_dtable.granularity: "Keyword"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    sorts: [stokke_pacing_looker_dtable.popup_keyword_metric desc]
    limit: 25
    show_view_names: false
    show_row_numbers: false
    truncate_column_names: false
    table_theme: white
    limit_displayed_rows: false
    series_cell_visualizations:
      stokke_pacing_looker_dtable.popup_keyword_metric:
        is_active: true
    listen:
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
    row: 33
    col: 0
    width: 24
    height: 8

  - name: Term View By
    type: filter
    tab_name: Campaign_Deep_Dive
    row: 41
    col: 0
    width: 12
    height: 1

  - name: Term Measure
    type: filter
    tab_name: Campaign_Deep_Dive
    row: 41
    col: 12
    width: 12
    height: 1

  - name: dd_terms
    title: "Search term performance — which queries drive spend and conversions?"
    tab_name: Campaign_Deep_Dive
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_grid
    fields: [stokke_pacing_looker_dtable.dim_term, stokke_pacing_looker_dtable.popup_term_metric,
      stokke_pacing_looker_dtable.flex_basic_metric_prior, stokke_pacing_looker_dtable.flex_basic_metric_delta_pct,
      stokke_pacing_looker_dtable.win_spend, stokke_pacing_looker_dtable.win_clicks,
      stokke_pacing_looker_dtable.win_conversions, stokke_pacing_looker_dtable.win_cpa,
      stokke_pacing_looker_dtable.win_roas]
    filters:
      stokke_pacing_looker_dtable.granularity: "Search Term"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    sorts: [stokke_pacing_looker_dtable.popup_term_metric desc]
    limit: 25
    show_view_names: false
    show_row_numbers: false
    truncate_column_names: false
    table_theme: white
    limit_displayed_rows: false
    series_cell_visualizations:
      stokke_pacing_looker_dtable.popup_term_metric:
        is_active: true
    note_state: collapsed
    note_display: below
    note_text: "Query intent comes from centrally maintained rules: the account's Brand / Non-Brand mapping first, then a shared query-pattern dictionary for Local, Informational and Transactional. Anything unmatched is Other."
    listen:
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
    row: 42
    col: 0
    width: 24
    height: 8

  - name: Intent Measure
    type: filter
    tab_name: Campaign_Deep_Dive
    row: 50
    col: 0
    width: 12
    height: 1

  - name: Match Type Measure
    type: filter
    tab_name: Campaign_Deep_Dive
    row: 50
    col: 12
    width: 12
    height: 1

  - name: dd_intent
    title: "Query intent mix"
    tab_name: Campaign_Deep_Dive
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_bar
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
    series_colors:
      stokke_pacing_looker_dtable.popup_intent_metric: "#EC5829"
      stokke_pacing_looker_dtable.flex_basic_metric_prior: "#D7D2CE"
    listen:
      Date Range: stokke_pacing_looker_dtable.scorecard_date_range
      Compare: stokke_pacing_looker_dtable.comparison_mode
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
      Intent Measure: stokke_pacing_looker_dtable.flex_basic_metric_selector
    row: 51
    col: 0
    width: 12
    height: 7

  - name: dd_matchtype
    title: "Match type performance"
    tab_name: Campaign_Deep_Dive
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_column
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
    series_colors:
      stokke_pacing_looker_dtable.popup_matchtype_metric: "#EC5829"
      stokke_pacing_looker_dtable.flex_basic_metric_prior: "#D7D2CE"
    note_state: collapsed
    note_display: below
    note_text: "Shopping and Performance Max campaigns have no match type; their keyword rows fall into 'Not applicable'."
    listen:
      Date Range: stokke_pacing_looker_dtable.scorecard_date_range
      Compare: stokke_pacing_looker_dtable.comparison_mode
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
      Match Type Measure: stokke_pacing_looker_dtable.flex_basic_metric_selector
    row: 51
    col: 12
    width: 12
    height: 7

  # ----------------------------------------------------- layer: coverage
  - name: dd_layer_coverage
    type: text
    tab_name: Campaign_Deep_Dive
    body_text: '<div style="border-top:1px solid #D7D2CE;padding-top:10px;font-family:''Inter Tight'',Inter,Roboto,Arial,sans-serif;"><div style="font-size:15px;font-weight:600;color:#1E1E1E;">Coverage</div><div style="font-size:12px;color:#716B65;">Impression share, rank loss and budget loss. The prototype also shows auction insights here; this data source has no competitor-level rows, so that tile has no equivalent.</div></div>'
    row: 58
    col: 0
    width: 24
    height: 2

  - name: Deep Coverage Highlight
    type: filter
    tab_name: Campaign_Deep_Dive
    row: 60
    col: 0
    width: 24
    height: 1

  - name: dd_coverage_trend
    title: "Search coverage, rank loss and budget loss — last 16 weeks"
    tab_name: Campaign_Deep_Dive
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_line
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
    series_colors:
      stokke_pacing_looker_dtable.coverage_impression_share: "#EC5829"
      stokke_pacing_looker_dtable.coverage_lost_is_rank: "#534F4B"
      stokke_pacing_looker_dtable.coverage_lost_is_budget: "#C3BCB5"
      stokke_pacing_looker_dtable.click_share: "#1E1E1E"
    listen:
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
    row: 61
    col: 0
    width: 12
    height: 8

  - name: dd_coverage_table
    title: "Coverage by ad group"
    tab_name: Campaign_Deep_Dive
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_grid
    fields: [stokke_pacing_looker_dtable.campaign, stokke_pacing_looker_dtable.ad_group,
      stokke_pacing_looker_dtable.popup_coverage_metric, stokke_pacing_looker_dtable.coverage_metric_prior,
      stokke_pacing_looker_dtable.coverage_metric_delta_pct, stokke_pacing_looker_dtable.win_impressionshare,
      stokke_pacing_looker_dtable.win_spend]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    sorts: [stokke_pacing_looker_dtable.win_spend desc]
    limit: 25
    show_view_names: false
    show_row_numbers: false
    truncate_column_names: false
    table_theme: white
    limit_displayed_rows: false
    series_cell_visualizations:
      stokke_pacing_looker_dtable.popup_coverage_metric:
        is_active: true
    listen:
      Date Range: stokke_pacing_looker_dtable.scorecard_date_range
      Compare: stokke_pacing_looker_dtable.comparison_mode
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
      Deep Coverage Highlight: stokke_pacing_looker_dtable.coverage_metric_selector
    row: 61
    col: 12
    width: 12
    height: 8

  # ------------------------------------- layer: where, how and what converts
  - name: dd_layer_where
    type: text
    tab_name: Campaign_Deep_Dive
    body_text: '<div style="border-top:1px solid #D7D2CE;padding-top:10px;font-family:''Inter Tight'',Inter,Roboto,Arial,sans-serif;"><div style="font-size:15px;font-weight:600;color:#1E1E1E;">Where, how and what converts</div><div style="font-size:12px;color:#716B65;">Device, brand split and conversion type. The prototype''s creative, landing page and audience tiles sit here too; this data source carries no ad, URL or audience columns, so brand split and conversion type take their place.</div></div>'
    row: 69
    col: 0
    width: 24
    height: 2

  - name: Device Measure
    type: filter
    tab_name: Campaign_Deep_Dive
    row: 71
    col: 0
    width: 8
    height: 1

  - name: dd_device
    title: "Device performance"
    tab_name: Campaign_Deep_Dive
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_grid
    fields: [stokke_pacing_looker_dtable.device_label, stokke_pacing_looker_dtable.popup_device_metric,
      stokke_pacing_looker_dtable.flex_metric_prior, stokke_pacing_looker_dtable.flex_metric_delta_pct,
      stokke_pacing_looker_dtable.win_spend, stokke_pacing_looker_dtable.win_clicks,
      stokke_pacing_looker_dtable.win_conversions, stokke_pacing_looker_dtable.win_cpa]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
    sorts: [stokke_pacing_looker_dtable.popup_device_metric desc]
    limit: 10
    show_view_names: false
    show_row_numbers: false
    truncate_column_names: false
    table_theme: white
    limit_displayed_rows: false
    series_cell_visualizations:
      stokke_pacing_looker_dtable.popup_device_metric:
        is_active: true
    listen:
      Date Range: stokke_pacing_looker_dtable.scorecard_date_range
      Compare: stokke_pacing_looker_dtable.comparison_mode
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
      Device Measure: stokke_pacing_looker_dtable.flex_metric_selector
    row: 72
    col: 0
    width: 24
    height: 8

  - name: Brand Measure
    type: filter
    tab_name: Campaign_Deep_Dive
    row: 80
    col: 0
    width: 12
    height: 1

  - name: Conversion Type Measure
    type: filter
    tab_name: Campaign_Deep_Dive
    row: 80
    col: 12
    width: 12
    height: 1

  - name: dd_brand
    title: "Brand and non-brand split"
    tab_name: Campaign_Deep_Dive
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_column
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
    series_colors:
      stokke_pacing_looker_dtable.popup_portfolio_metric: "#EC5829"
      stokke_pacing_looker_dtable.flex_metric_prior: "#D7D2CE"
    listen:
      Date Range: stokke_pacing_looker_dtable.scorecard_date_range
      Compare: stokke_pacing_looker_dtable.comparison_mode
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
      Brand Measure: stokke_pacing_looker_dtable.flex_metric_selector
    row: 81
    col: 0
    width: 12
    height: 7

  - name: dd_conversion_types
    title: "What converts — by conversion type"
    tab_name: Campaign_Deep_Dive
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_grid
    fields: [stokke_pacing_looker_dtable.conversion_type, stokke_pacing_looker_dtable.flex_basic_metric,
      stokke_pacing_looker_dtable.flex_basic_metric_prior, stokke_pacing_looker_dtable.flex_basic_metric_delta_pct]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
      stokke_pacing_looker_dtable.in_cmp_scope: "Yes"
      stokke_pacing_looker_dtable.conversion_type: "-Static Metrics"
    sorts: [stokke_pacing_looker_dtable.flex_basic_metric desc]
    limit: 25
    show_view_names: false
    show_row_numbers: false
    truncate_column_names: false
    table_theme: white
    limit_displayed_rows: false
    series_cell_visualizations:
      stokke_pacing_looker_dtable.flex_basic_metric:
        is_active: true
    note_state: collapsed
    note_display: below
    note_text: "Conversion counts and value are reported per conversion type; impressions, clicks and cost sit on the 'Static Metrics' rows, which this tile excludes. Cost-based measures are therefore blank here by design."
    listen:
      Date Range: stokke_pacing_looker_dtable.scorecard_date_range
      Compare: stokke_pacing_looker_dtable.comparison_mode
      Client: stokke_pacing_looker_dtable.client
      Publisher: stokke_pacing_looker_dtable.publisher
      Account: stokke_pacing_looker_dtable.account
      Campaign Type: stokke_pacing_looker_dtable.channel
      Brand: stokke_pacing_looker_dtable.brand_non_brand
      Campaign: stokke_pacing_looker_dtable.campaign
      Conversion Type Measure: stokke_pacing_looker_dtable.flex_basic_metric_selector
    row: 81
    col: 12
    width: 12
    height: 7

  - name: dd_footnote
    type: text
    tab_name: Campaign_Deep_Dive
    body_text: '<div style="border-top:1px solid #D7D2CE;padding-top:10px;font-family:''Inter Tight'',Inter,Roboto,Arial,sans-serif;font-size:12px;color:#534F4B;"><b>Not modelled from this source.</b> Auction insights (competitor impression share, overlap rate, position above rate, outranking share), landing pages and page speed, audiences, ad creative and ad strength, quality score, and top-of-page / absolute-top rates. None of these have a column in Stokke_Pacing_Looker_dtable; each needs its own fact table before the matching prototype tile can be built.</div>'
    row: 88
    col: 0
    width: 24
    height: 3

  - name: ov_coverage_note
    type: text
    tab_name: Performance_Overview
    body_text: '<div style="display:flex;align-items:center;height:100%;font-family:''Inter Tight'',Inter,Roboto,Arial,sans-serif;font-size:11px;color:#716B65;">Last 16 weeks, all campaigns in scope.</div>'
    row: 49
    col: 0
    width: 24
    height: 1
