---
- dashboard: search_dashboard
  title: "Stokke · Search Dashboard"
  layout: newspaper
  preferred_viewer: dashboards-next
  crossfilter_enabled: true
  refresh: 12 hours
  filters_location_top: false

  tabs:
  - name: Conversion
    label: Conversion
  - name: Traffic
    label: Traffic
  - name: Targeting
    label: Targeting
  - name: Creative
    label: Creative
  - name: Competition
    label: Competition
  - name: Pacing
    label: Pacing
  - name: Dump
    label: Dump Tables
  - name: WoW
    label: WoW Overview
  - name: Docs
    label: Campaign & Budget

  # ===========================================================================
  # Filter bar (replaces the Data Studio control row)
  # ===========================================================================
  filters:

  - name: Client
    title: "Client"
    type: field_filter
    default_value: 'Procore'
    allow_multiple_values: false
    required: false
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.client
    ui_config:
      display: inline

  - name: Account
    title: Account
    type: field_filter
    default_value: ''
    allow_multiple_values: true
    required: false
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: [Client]
    field: stokke_pacing_looker_dtable.account

  - name: Account ID
    title: "Account ID"
    type: field_filter
    default_value: ''
    allow_multiple_values: false
    required: false
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: [Client, Account]
    field: stokke_pacing_looker_dtable.account_id
    ui_config:
      display: inline

  - name: Date Range
    title: Date Range
    type: field_filter
    default_value: 30 days
    allow_multiple_values: true
    required: false
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.date_date

  - name: Segment 1
    title: Segment 1
    type: field_filter
    default_value: ''
    allow_multiple_values: true
    required: false
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: [Account]
    field: stokke_pacing_looker_dtable.segment_1
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Segment 2
    title: Segment 2
    type: field_filter
    default_value: ''
    allow_multiple_values: true
    required: false
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: [Account]
    field: stokke_pacing_looker_dtable.segment_2
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Segment 3
    title: Segment 3
    type: field_filter
    default_value: ''
    allow_multiple_values: true
    required: false
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: [Account]
    field: stokke_pacing_looker_dtable.segment_3
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Segment 1 (WoW)
    title: Segment 1
    type: field_filter
    default_value: ''
    allow_multiple_values: true
    required: false
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: [Account]
    field: stokke_pacing_looker_dtable.segment_1
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Segment 2 (WoW)
    title: Segment 2
    type: field_filter
    default_value: ''
    allow_multiple_values: true
    required: false
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: [Account]
    field: stokke_pacing_looker_dtable.segment_2
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Segment 3 (WoW)
    title: Segment 3
    type: field_filter
    default_value: ''
    allow_multiple_values: true
    required: false
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: [Account]
    field: stokke_pacing_looker_dtable.segment_3
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Campaign
    title: Campaign
    type: field_filter
    default_value: ''
    allow_multiple_values: true
    required: false
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: [Account]
    field: stokke_pacing_looker_dtable.campaign
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Conversion Type
    title: Conversion Type
    type: field_filter
    default_value: ''
    allow_multiple_values: true
    required: false
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: [Account]
    field: stokke_pacing_looker_dtable.conversion_type

  - name: Select Date Granularity
    title: "Select Date Granularity"
    type: field_filter
    default_value: day
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.date_granularity

  - name: Select 1st Metric
    title: "Bars"
    type: field_filter
    default_value: impressions
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.metric_1_selector
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Select 2nd Metric
    title: "Line"
    type: field_filter
    default_value: ctr
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.metric_2_selector
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Select 1st Metric (Breakdown)
    title: "Metric"
    type: field_filter
    default_value: impressions
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.metric_selector_conv_s2
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Breakdown 1
    title: "Rows Dimension"
    type: field_filter
    default_value: brandNonBrand
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.breakdown_1_selector
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Breakdown 2
    title: "Color Dimension"
    type: field_filter
    default_value: campaign
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.breakdown_2_selector
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Dump Dimension
    title: "Dimension"
    type: field_filter
    default_value: campaign
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.dump_dimension_selector
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Dump Metric
    title: "Metric"
    type: field_filter
    default_value: clicks
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.dump_metric_selector
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Breakdown (Over Time)
    title: "Breakdown"
    type: field_filter
    default_value: brandNonBrand
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.breakdown_dimension_overtime_selector
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Select 1st Metric (Top Campaigns)
    title: "1st Metric"
    type: field_filter
    default_value: impressions
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.metric_selector_conv_s3
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Channel
    title: Channel
    type: field_filter
    default_value: ''
    allow_multiple_values: true
    required: false
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: [Account]
    field: stokke_pacing_looker_dtable.channel

  - name: Keyword
    title: Keyword
    type: field_filter
    default_value: ''
    allow_multiple_values: true
    required: false
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: [Account]
    field: stokke_pacing_looker_dtable.keyword

  - name: Select 1st Metric (Traffic Trend)
    title: "1st Metric"
    type: field_filter
    default_value: impressions
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.traffic_trend_metric_selector
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Select 1st Metric (Traffic Breakdown)
    title: "1st Metric"
    type: field_filter
    default_value: impressions
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.traffic_breakdown_metric_selector
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Traffic Breakdown 1
    title: "Rows Dimension"
    type: field_filter
    default_value: brandNonBrand
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.traffic_breakdown_1_selector
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Traffic Breakdown 2
    title: "Color Dimension"
    type: field_filter
    default_value: campaign
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.traffic_breakdown_2_selector
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Select 1st Metric (Traffic Campaign)
    title: "1st Metric"
    type: field_filter
    default_value: impressions
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.traffic_campaign_metric_selector
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Clicks by campaign (Dimension)
    title: "Dimension"
    type: field_filter
    default_value: campaign
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.traffic_by_campaign_dimension_selector
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Traffic Trend Breakdown 1
    title: "Rows Dimension"
    type: field_filter
    default_value: brandNonBrand
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.traffic_trend_breakdown_1_selector
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Traffic Trend Breakdown 2
    title: "Series Dimension"
    type: field_filter
    default_value: campaign
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.traffic_trend_breakdown_2_selector
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Traffic Trend 2nd Metric
    title: "2nd Metric"
    type: field_filter
    default_value: ctr
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.traffic_trend_metric_2_selector
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Select 1st Metric (Targeting Trend)
    title: "1st Metric"
    type: field_filter
    default_value: impressions
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.targeting_trend_metric_selector
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Select 1st Metric (Targeting Search)
    title: "1st Metric"
    type: field_filter
    default_value: impressions
    allow_multiple_values: false
    required: true
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.targeting_search_metric_selector
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Ad Group
    title: "Ad Group"
    type: field_filter
    default_value: ''
    allow_multiple_values: true
    required: false
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: [Account]
    field: stokke_pacing_looker_dtable.ad_group
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Keyword (Text)
    title: "Keyword"
    type: field_filter
    default_value: ''
    allow_multiple_values: false
    required: false
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: [Account]
    field: stokke_pacing_looker_dtable.keyword
    ui_config:
      display: inline

  - name: Budget Line Item
    title: Budget Line Item
    type: field_filter
    default_value: ''
    allow_multiple_values: true
    required: false
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: [Account]
    field: stokke_pacing_looker_dtable.budget_line_item

  # ===========================================================================
  # Elements
  # ===========================================================================
  elements:

  # ------------------------------------------------------------- TAB: Conversion
  - name: logo_conversion
    type: text
    tab_name: Conversion
    body_text: '<div style="display:flex;align-items:center;justify-content:center;height:100%;"><img src="https://usercentrics.com/wp-content/uploads/2020/04/Dept.svg?v=efb74c10d9daf4c6" style="height: 50px;" /></div>'
    row: 0
    col: 0
    width: 3
    height: 3
  - name: conversion_title
    type: text
    tab_name: Conversion
    body_text: '<div style="display:flex;justify-content:center;align-items:center;height:56px;border-radius:16px;background:#1a73e8;box-shadow:0 2px 8px rgba(26,115,232,.25);"><span style="font-family:''Google Sans'',Roboto,Arial,sans-serif;font-size:20px;font-weight:600;color:white;letter-spacing:0.3px;">Conversion Dashboard</span></div>'
    row: 0
    col: 3
    width: 21
    height: 3

  - name: conversion_trend
    title: "Performance over time"
    tab_name: Conversion
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_column
    fields: [stokke_pacing_looker_dtable.dynamic_date, stokke_pacing_looker_dtable.metric_1,
      stokke_pacing_looker_dtable.metric_2]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
    sorts: [stokke_pacing_looker_dtable.dynamic_date]
    limit: 500
    x_axis_gridlines: false
    y_axis_gridlines: true
    show_view_names: false
    show_y_axis_labels: true
    show_x_axis_ticks: true
    y_axis_scale_mode: linear
    stacking: ''
    show_value_labels: false
    label_density: 25
    legend_position: center
    point_style: none
    show_null_points: false
    interpolation: linear
    series_types:
      stokke_pacing_looker_dtable.metric_2: line
    series_colors:
      stokke_pacing_looker_dtable.metric_1: "#f4a142"
      stokke_pacing_looker_dtable.metric_2: "#1a73e8"
    y_axes: [{label: '', orientation: left, series: [{axisId: stokke_pacing_looker_dtable.metric_1,
            id: stokke_pacing_looker_dtable.metric_1, name: Bars}], showLabels: true,
        showValues: true, unpinAxis: false, tickDensity: default, tickDensityCustom: 5,
        type: linear, valueFormat: '[>=1000000]0.0,,"M";[>=1000]0.0,"K";#,##0'}, {label: '', orientation: right, series: [{axisId: stokke_pacing_looker_dtable.metric_2,
            id: stokke_pacing_looker_dtable.metric_2, name: Line}], showLabels: true,
        showValues: true, unpinAxis: false, tickDensity: default, tickDensityCustom: 5,
        type: linear}]
    listen:
      Account: stokke_pacing_looker_dtable.account
      Date Range: stokke_pacing_looker_dtable.date_date
      Client: stokke_pacing_looker_dtable.client
      Account ID: stokke_pacing_looker_dtable.account_id
      Segment 1: stokke_pacing_looker_dtable.segment_1
      Segment 2: stokke_pacing_looker_dtable.segment_2
      Segment 3: stokke_pacing_looker_dtable.segment_3
      Campaign: stokke_pacing_looker_dtable.campaign
      Conversion Type: stokke_pacing_looker_dtable.conversion_type
      Select 1st Metric: stokke_pacing_looker_dtable.metric_1_selector
      Select 2nd Metric: stokke_pacing_looker_dtable.metric_2_selector
      Select Date Granularity: stokke_pacing_looker_dtable.date_granularity
    row: 4
    col: 0
    width: 24
    height: 8

  - name: Select 1st Metric
    type: filter
    tab_name: Conversion
    row: 3
    col: 0
    width: 8
    height: 1

  - name: Select 2nd Metric
    type: filter
    tab_name: Conversion
    row: 3
    col: 8
    width: 8
    height: 1

  - name: Select 1st Metric (Breakdown)
    type: filter
    tab_name: Conversion
    row: 12
    col: 0
    width: 8
    height: 1

  - name: Breakdown 1
    type: filter
    tab_name: Conversion
    row: 12
    col: 8
    width: 8
    height: 1

  - name: Breakdown 2
    type: filter
    tab_name: Conversion
    row: 12
    col: 16
    width: 8
    height: 1

  - name: conversion_breakdown_vs
    title: "Breakdown comparison"
    tab_name: Conversion
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_bar
    fields: [stokke_pacing_looker_dtable.breakdown_1, stokke_pacing_looker_dtable.breakdown_2,
      stokke_pacing_looker_dtable.metric_conv_s2]
    pivots: [stokke_pacing_looker_dtable.breakdown_2]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
    sorts: [stokke_pacing_looker_dtable.metric_conv_s2 desc 0]
    limit: 25
    column_limit: 12
    stacking: normal
    show_view_names: false
    show_value_labels: false
    legend_position: center
    x_axis_gridlines: false
    y_axis_gridlines: true
    value_format: '[>=1000000]0.0,,"M";[>=1000]0.0,"K";#,##0'
    y_axes: [{label: '', orientation: left, series: [{axisId: stokke_pacing_looker_dtable.metric_conv_s2,
            id: stokke_pacing_looker_dtable.metric_conv_s2, name: Bars}], showLabels: true,
        showValues: true, unpinAxis: false, tickDensity: default, tickDensityCustom: 5,
        type: linear, valueFormat: '[>=1000000]0.0,,"M";[>=1000]0.0,"K";#,##0'}]
    listen:
      Account: stokke_pacing_looker_dtable.account
      Date Range: stokke_pacing_looker_dtable.date_date
      Client: stokke_pacing_looker_dtable.client
      Account ID: stokke_pacing_looker_dtable.account_id
      Segment 1: stokke_pacing_looker_dtable.segment_1
      Segment 2: stokke_pacing_looker_dtable.segment_2
      Segment 3: stokke_pacing_looker_dtable.segment_3
      Campaign: stokke_pacing_looker_dtable.campaign
      Conversion Type: stokke_pacing_looker_dtable.conversion_type
      Select 1st Metric (Breakdown): stokke_pacing_looker_dtable.metric_selector_conv_s2
      Breakdown 1: stokke_pacing_looker_dtable.breakdown_1_selector
      Breakdown 2: stokke_pacing_looker_dtable.breakdown_2_selector
    row: 13
    col: 0
    width: 24
    height: 8

  - name: Select 1st Metric (Top Campaigns)
    type: filter
    tab_name: Conversion
    row: 21
    col: 0
    width: 8
    height: 1

  - name: Breakdown (Over Time)
    type: filter
    tab_name: Conversion
    row: 21
    col: 8
    width: 8
    height: 1

  - name: conversion_by_campaign
    title: "Breakdown over time"
    tab_name: Conversion
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_column
    fields: [stokke_pacing_looker_dtable.dynamic_date, stokke_pacing_looker_dtable.breakdown_1,
      stokke_pacing_looker_dtable.metric_conv_s3]
    pivots: [stokke_pacing_looker_dtable.breakdown_1]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
    sorts: [stokke_pacing_looker_dtable.dynamic_date]
    limit: 500
    column_limit: 20
    show_view_names: false
    show_value_labels: false
    x_axis_gridlines: false
    y_axis_gridlines: true
    legend_position: center
    stacking: normal
    value_format: '[>=1000000]0.0,,"M";[>=1000]0.0,"K";#,##0'
    series_colors:
      stokke_pacing_looker_dtable.metric_conv_s3: "#1a73e8"
    y_axes: [{label: '', orientation: left, series: [{axisId: stokke_pacing_looker_dtable.metric_conv_s3,
            id: stokke_pacing_looker_dtable.metric_conv_s3, name: Bars}], showLabels: true,
        showValues: true, unpinAxis: false, tickDensity: default, tickDensityCustom: 5,
        type: linear, valueFormat: '[>=1000000]0.0,,"M";[>=1000]0.0,"K";#,##0'}]
    listen:
      Account: stokke_pacing_looker_dtable.account
      Date Range: stokke_pacing_looker_dtable.date_date
      Client: stokke_pacing_looker_dtable.client
      Account ID: stokke_pacing_looker_dtable.account_id
      Segment 1: stokke_pacing_looker_dtable.segment_1
      Segment 2: stokke_pacing_looker_dtable.segment_2
      Segment 3: stokke_pacing_looker_dtable.segment_3
      Campaign: stokke_pacing_looker_dtable.campaign
      Conversion Type: stokke_pacing_looker_dtable.conversion_type
      Select 1st Metric (Top Campaigns): stokke_pacing_looker_dtable.metric_selector_conv_s3
      Select Date Granularity: stokke_pacing_looker_dtable.date_granularity
      Breakdown (Over Time): stokke_pacing_looker_dtable.breakdown_dimension_overtime_selector
    row: 22
    col: 0
    width: 24
    height: 8

  # ---------------------------------------------------------------- TAB: Traffic
  - name: logo_traffic
    type: text
    tab_name: Traffic
    body_text: '<div style="display:flex;align-items:center;justify-content:center;height:100%;"><img src="https://usercentrics.com/wp-content/uploads/2020/04/Dept.svg?v=efb74c10d9daf4c6" style="height: 50px;" /></div>'
    row: 0
    col: 0
    width: 3
    height: 3
  - name: traffic_title
    type: text
    tab_name: Traffic
    body_text: '<div style="display:flex;justify-content:center;align-items:center;height:56px;border-radius:16px;background:#1a73e8;box-shadow:0 2px 8px rgba(26,115,232,.25);"><span style="font-family:''Google Sans'',Roboto,Arial,sans-serif;font-size:20px;font-weight:600;color:white;letter-spacing:0.3px;">Traffic Dashboard</span></div>'
    row: 0
    col: 3
    width: 21
    height: 3

  - name: Select 1st Metric (Traffic Trend)
    type: filter
    tab_name: Traffic
    row: 3
    col: 0
    width: 8
    height: 1

  - name: traffic_trend
    title: "Clicks & CTR over time"
    tab_name: Traffic
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_column
    fields: [stokke_pacing_looker_dtable.dynamic_date, stokke_pacing_looker_dtable.total_clicks,
      stokke_pacing_looker_dtable.traffic_trend_metric_1]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
    sorts: [stokke_pacing_looker_dtable.dynamic_date]
    limit: 500
    column_limit: 20
    x_axis_gridlines: false
    y_axis_gridlines: true
    show_view_names: false
    stacking: normal
    show_value_labels: false
    legend_position: center
    point_style: none
    interpolation: linear
    series_types:
      stokke_pacing_looker_dtable.traffic_trend_metric_1: line
    series_colors:
      stokke_pacing_looker_dtable.total_clicks: "#f4a142"
      stokke_pacing_looker_dtable.traffic_trend_metric_1: "#1a73e8"
    value_format: '[>=1000000]0.0,,"M";[>=1000]0.0,"K";#,##0'
    y_axes: [{label: '', orientation: left, series: [{axisId: stokke_pacing_looker_dtable.total_clicks,
            id: stokke_pacing_looker_dtable.total_clicks, name: Bars}], showLabels: true,
        showValues: true, unpinAxis: false, tickDensity: default, tickDensityCustom: 5,
        type: linear, valueFormat: '[>=1000000]0.0,,"M";[>=1000]0.0,"K";#,##0'}, {label: '', orientation: right, series: [{axisId: stokke_pacing_looker_dtable.traffic_trend_metric_1,
            id: stokke_pacing_looker_dtable.traffic_trend_metric_1, name: Line}], showLabels: true,
        showValues: true, unpinAxis: false, tickDensity: default, tickDensityCustom: 5,
        type: linear, valueFormat: '[>=1000000]0.0,,"M";[>=1000]0.0,"K";#,##0'}]
    listen:
      Account: stokke_pacing_looker_dtable.account
      Date Range: stokke_pacing_looker_dtable.date_date
      Client: stokke_pacing_looker_dtable.client
      Account ID: stokke_pacing_looker_dtable.account_id
      Segment 1: stokke_pacing_looker_dtable.segment_1
      Segment 2: stokke_pacing_looker_dtable.segment_2
      Segment 3: stokke_pacing_looker_dtable.segment_3
      Conversion Type: stokke_pacing_looker_dtable.conversion_type_filter
      Select Date Granularity: stokke_pacing_looker_dtable.date_granularity
      Select 1st Metric (Traffic Trend): stokke_pacing_looker_dtable.traffic_trend_metric_selector
    row: 4
    col: 0
    width: 24
    height: 8

  - name: Select 1st Metric (Traffic Breakdown)
    type: filter
    tab_name: Traffic
    row: 11
    col: 0
    width: 8
    height: 1

  - name: Traffic Breakdown 1
    type: filter
    tab_name: Traffic
    row: 11
    col: 8
    width: 8
    height: 1

  - name: Traffic Breakdown 2
    type: filter
    tab_name: Traffic
    row: 11
    col: 16
    width: 8
    height: 1

  - name: traffic_breakdown_vs
    title: "Clicks — Breakdown 1 vs Breakdown 2"
    tab_name: Traffic
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_bar
    fields: [stokke_pacing_looker_dtable.traffic_breakdown_1, stokke_pacing_looker_dtable.traffic_breakdown_2,
      stokke_pacing_looker_dtable.traffic_breakdown_metric_1]
    pivots: [stokke_pacing_looker_dtable.traffic_breakdown_2]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
    sorts: [stokke_pacing_looker_dtable.traffic_breakdown_metric_1 desc 0]
    limit: 25
    column_limit: 12
    stacking: normal
    show_view_names: false
    show_value_labels: false
    legend_position: center
    x_axis_gridlines: false
    y_axis_gridlines: true
    y_axes: [{label: '', orientation: left, series: [{axisId: stokke_pacing_looker_dtable.traffic_breakdown_metric_1,
            id: stokke_pacing_looker_dtable.traffic_breakdown_metric_1, name: Bars}], showLabels: true,
        showValues: true, unpinAxis: false, tickDensity: default, tickDensityCustom: 5,
        type: linear, valueFormat: '[>=1000000]0.0,,"M";[>=1000]0.0,"K";#,##0'}]
    listen:
      Account: stokke_pacing_looker_dtable.account
      Date Range: stokke_pacing_looker_dtable.date_date
      Client: stokke_pacing_looker_dtable.client
      Account ID: stokke_pacing_looker_dtable.account_id
      Segment 1: stokke_pacing_looker_dtable.segment_1
      Segment 2: stokke_pacing_looker_dtable.segment_2
      Segment 3: stokke_pacing_looker_dtable.segment_3
      Select Date Granularity: stokke_pacing_looker_dtable.date_granularity
      Select 1st Metric (Traffic Breakdown): stokke_pacing_looker_dtable.traffic_breakdown_metric_selector
      Traffic Breakdown 1: stokke_pacing_looker_dtable.traffic_breakdown_1_selector
      Traffic Breakdown 2: stokke_pacing_looker_dtable.traffic_breakdown_2_selector
    row: 12
    col: 0
    width: 24
    height: 8

  - name: Select 1st Metric (Traffic Campaign)
    type: filter
    tab_name: Traffic
    row: 19
    col: 0
    width: 6
    height: 1

  - name: Clicks by campaign (Dimension)
    type: filter
    tab_name: Traffic
    row: 19
    col: 6
    width: 6
    height: 1

  - name: traffic_by_campaign
    title: "Clicks by campaign"
    tab_name: Traffic
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_column
    fields: [stokke_pacing_looker_dtable.dynamic_date, stokke_pacing_looker_dtable.traffic_by_campaign_dimension,
      stokke_pacing_looker_dtable.traffic_campaign_metric_1]
    pivots: [stokke_pacing_looker_dtable.traffic_by_campaign_dimension]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
    sorts: [stokke_pacing_looker_dtable.dynamic_date]
    limit: 500
    column_limit: 20
    show_view_names: false
    show_value_labels: false
    x_axis_gridlines: false
    y_axis_gridlines: true
    legend_position: center
    stacking: normal
    value_format: '[>=1000000]0.0,,"M";[>=1000]0.0,"K";#,##0'
    series_colors:
      stokke_pacing_looker_dtable.traffic_campaign_metric_1: "#1a73e8"
    y_axes: [{label: '', orientation: left, series: [{axisId: stokke_pacing_looker_dtable.traffic_campaign_metric_1,
            id: stokke_pacing_looker_dtable.traffic_campaign_metric_1, name: Bars}], showLabels: true,
        showValues: true, unpinAxis: false, tickDensity: default, tickDensityCustom: 5,
        type: linear, valueFormat: '[>=1000000]0.0,,"M";[>=1000]0.0,"K";#,##0'}]
    listen:
      Account: stokke_pacing_looker_dtable.account
      Date Range: stokke_pacing_looker_dtable.date_date
      Client: stokke_pacing_looker_dtable.client
      Account ID: stokke_pacing_looker_dtable.account_id
      Segment 1: stokke_pacing_looker_dtable.segment_1
      Segment 2: stokke_pacing_looker_dtable.segment_2
      Segment 3: stokke_pacing_looker_dtable.segment_3
      Select Date Granularity: stokke_pacing_looker_dtable.date_granularity
      Conversion Type: stokke_pacing_looker_dtable.conversion_type_filter
      Select 1st Metric (Traffic Campaign): stokke_pacing_looker_dtable.traffic_campaign_metric_selector
      Clicks by campaign (Dimension): stokke_pacing_looker_dtable.traffic_by_campaign_dimension_selector
    row: 20
    col: 0
    width: 24
    height: 8

  # -------------------------------------------------------------- TAB: Targeting
  - name: logo_targeting
    type: text
    tab_name: Targeting
    body_text: '<div style="display:flex;align-items:center;justify-content:center;height:100%;"><img src="https://usercentrics.com/wp-content/uploads/2020/04/Dept.svg?v=efb74c10d9daf4c6" style="height: 50px;" /></div>'
    row: 0
    col: 0
    width: 3
    height: 3
  - name: targeting_title
    type: text
    tab_name: Targeting
    body_text: '<div style="display:flex;justify-content:center;align-items:center;height:56px;border-radius:16px;background:#1a73e8;box-shadow:0 2px 8px rgba(26,115,232,.25);"><span style="font-family:''Google Sans'',Roboto,Arial,sans-serif;font-size:20px;font-weight:600;color:white;letter-spacing:0.3px;">Targeting Dashboard</span></div>'
    row: 0
    col: 3
    width: 21
    height: 3

  - name: Select 1st Metric (Targeting Trend)
    type: filter
    tab_name: Targeting
    row: 3
    col: 0
    width: 8
    height: 1

  - name: targeting_clicks_trend
    title: "Clicks over time"
    tab_name: Targeting
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_area
    fields: [stokke_pacing_looker_dtable.date_date, stokke_pacing_looker_dtable.targeting_trend_metric_1]
    fill_fields: [stokke_pacing_looker_dtable.date_date]
    filters:
      stokke_pacing_looker_dtable.keyword: "-NULL,-\"\""
      stokke_pacing_looker_dtable.granularity: "Keyword"
    sorts: [stokke_pacing_looker_dtable.date_date]
    limit: 500
    x_axis_gridlines: false
    y_axis_gridlines: true
    show_view_names: false
    stacking: ''
    point_style: none
    interpolation: linear
    show_value_labels: false
    legend_position: center
    series_colors:
      stokke_pacing_looker_dtable.targeting_trend_metric_1: "#1a73e8"
    listen:
      Account: stokke_pacing_looker_dtable.account
      Date Range: stokke_pacing_looker_dtable.date_date
      Client: stokke_pacing_looker_dtable.client
      Account ID: stokke_pacing_looker_dtable.account_id
      Select Date Granularity: stokke_pacing_looker_dtable.date_granularity
      Keyword: stokke_pacing_looker_dtable.keyword
      Select 1st Metric (Targeting Trend): stokke_pacing_looker_dtable.targeting_trend_metric_selector
    row: 4
    col: 0
    width: 24
    height: 8

  - name: Keyword (Text)
    type: filter
    tab_name: Targeting
    row: 11
    col: 0
    width: 6
    height: 1

  - name: targeting_keywords
    title: "Keywords"
    tab_name: Targeting
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_grid
    fields: [stokke_pacing_looker_dtable.keyword, stokke_pacing_looker_dtable.total_cost,
      stokke_pacing_looker_dtable.total_clicks, stokke_pacing_looker_dtable.total_conversions_measure,
      stokke_pacing_looker_dtable.ctr, stokke_pacing_looker_dtable.cpc, stokke_pacing_looker_dtable.total_impressions,
      stokke_pacing_looker_dtable.conversion_rate]
    filters:
      stokke_pacing_looker_dtable.keyword: "-NULL,-\"\""
      stokke_pacing_looker_dtable.granularity: "Keyword"
    sorts: [stokke_pacing_looker_dtable.total_clicks desc]
    limit: 500
    show_view_names: false
    show_row_numbers: false
    show_totals: true
    show_row_totals: false
    table_theme: white
    limit_displayed_rows: false
    enable_conditional_formatting: false
    header_font_size: 12
    rows_font_size: 12
    listen:
      Account: stokke_pacing_looker_dtable.account
      Date Range: stokke_pacing_looker_dtable.date_date
      Client: stokke_pacing_looker_dtable.client
      Account ID: stokke_pacing_looker_dtable.account_id
      Select Date Granularity: stokke_pacing_looker_dtable.date_granularity
      Segment 1: stokke_pacing_looker_dtable.segment_1
      Segment 2: stokke_pacing_looker_dtable.segment_2
      Segment 3: stokke_pacing_looker_dtable.segment_3
      Campaign: stokke_pacing_looker_dtable.campaign
      Keyword (Text): stokke_pacing_looker_dtable.keyword
    row: 12
    col: 0
    width: 24
    height: 9

  - name: Ad Group
    type: filter
    tab_name: Targeting
    row: 21
    col: 0
    width: 8
    height: 1

  - name: Select 1st Metric (Targeting Search)
    type: filter
    tab_name: Targeting
    row: 21
    col: 8
    width: 8
    height: 1

  - name: targeting_search_terms
    title: "Search terms"
    tab_name: Targeting
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_grid
    fields: [stokke_pacing_looker_dtable.search_term, stokke_pacing_looker_dtable.total_cost,
      stokke_pacing_looker_dtable.total_clicks, stokke_pacing_looker_dtable.total_conversions_measure,
      stokke_pacing_looker_dtable.ctr, stokke_pacing_looker_dtable.cpc, stokke_pacing_looker_dtable.total_impressions,
      stokke_pacing_looker_dtable.conversion_rate]
    filters:
      stokke_pacing_looker_dtable.keyword: "-NULL,-\"\""
      stokke_pacing_looker_dtable.granularity: "Search Term"
    sorts: [stokke_pacing_looker_dtable.total_clicks desc]
    limit: 500
    show_view_names: false
    show_row_numbers: false
    show_totals: true
    show_row_totals: false
    table_theme: white
    limit_displayed_rows: false
    header_font_size: 12
    rows_font_size: 12
    listen:
      Account: stokke_pacing_looker_dtable.account
      Date Range: stokke_pacing_looker_dtable.date_date
      Client: stokke_pacing_looker_dtable.client
      Account ID: stokke_pacing_looker_dtable.account_id
      Select Date Granularity: stokke_pacing_looker_dtable.date_granularity
      Campaign: stokke_pacing_looker_dtable.campaign
      Ad Group: stokke_pacing_looker_dtable.ad_group
      Keyword: stokke_pacing_looker_dtable.keyword
      Select 1st Metric (Targeting Search): stokke_pacing_looker_dtable.targeting_search_metric_selector
    row: 22
    col: 0
    width: 24
    height: 9

  # --------------------------------------------------------------- TAB: Creative
  - name: logo_creative
    type: text
    tab_name: Creative
    body_text: '<div style="display:flex;align-items:center;justify-content:center;height:100%;"><img src="https://usercentrics.com/wp-content/uploads/2020/04/Dept.svg?v=efb74c10d9daf4c6" style="height: 50px;" /></div>'
    row: 0
    col: 0
    width: 3
    height: 3
  - name: creative_title
    type: text
    tab_name: Creative
    body_text: '<div style="display:flex;justify-content:center;align-items:center;height:56px;border-radius:16px;background:#1a73e8;box-shadow:0 2px 8px rgba(26,115,232,.25);"><span style="font-family:''Google Sans'',Roboto,Arial,sans-serif;font-size:20px;font-weight:600;color:white;letter-spacing:0.3px;">Creative Dashboard</span></div>'
    row: 0
    col: 3
    width: 21
    height: 3

  - name: creative_clicks_ctr
    title: "Clicks & CTR"
    tab_name: Creative
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_column
    fields: [stokke_pacing_looker_dtable.dynamic_date, stokke_pacing_looker_dtable.total_clicks,
      stokke_pacing_looker_dtable.ctr]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
    sorts: [stokke_pacing_looker_dtable.total_clicks desc]
    limit: 100
    x_axis_gridlines: false
    y_axis_gridlines: true
    show_view_names: false
    stacking: ''
    show_value_labels: false
    legend_position: center
    point_style: none
    interpolation: linear
    series_types:
      stokke_pacing_looker_dtable.ctr: line
    series_colors:
      stokke_pacing_looker_dtable.total_clicks: "#1a73e8"
      stokke_pacing_looker_dtable.ctr: "#f4a142"
    y_axes: [{label: Clicks, orientation: left, series: [{axisId: stokke_pacing_looker_dtable.total_clicks,
            id: stokke_pacing_looker_dtable.total_clicks, name: Clicks}], showLabels: true,
        showValues: true, unpinAxis: false, tickDensity: default, type: linear}, {label: CTR,
        orientation: right, series: [{axisId: stokke_pacing_looker_dtable.ctr, id: stokke_pacing_looker_dtable.ctr,
            name: CTR}], showLabels: true, showValues: true, unpinAxis: false, tickDensity: default,
        type: linear}]
    listen:
      Account: stokke_pacing_looker_dtable.account
      Date Range: stokke_pacing_looker_dtable.date_date
      Client: stokke_pacing_looker_dtable.client
      Account ID: stokke_pacing_looker_dtable.account_id
      Segment 1: stokke_pacing_looker_dtable.segment_1
      Segment 2: stokke_pacing_looker_dtable.segment_2
      Segment 3: stokke_pacing_looker_dtable.segment_3
      Campaign: stokke_pacing_looker_dtable.campaign
      Select Date Granularity: stokke_pacing_looker_dtable.date_granularity
    row: 3
    col: 0
    width: 24
    height: 8

  - name: creative_lost_is_rank
    title: "Search Lost IS (Rank) by campaign"
    tab_name: Creative
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_bar
    fields: [stokke_pacing_looker_dtable.campaign, stokke_pacing_looker_dtable.search_lost_is_rank_pct_static_metrics]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
    sorts: [stokke_pacing_looker_dtable.search_lost_is_rank_pct_static_metrics desc]
    limit: 10
    show_view_names: false
    show_value_labels: false
    x_axis_gridlines: false
    y_axis_gridlines: true
    legend_position: center
    series_colors:
      stokke_pacing_looker_dtable.search_lost_is_rank_pct_static_metrics: "#1a73e8"
    listen:
      Account: stokke_pacing_looker_dtable.account
      Date Range: stokke_pacing_looker_dtable.date_date
      Client: stokke_pacing_looker_dtable.client
      Account ID: stokke_pacing_looker_dtable.account_id
      Segment 1: stokke_pacing_looker_dtable.segment_1
      Segment 2: stokke_pacing_looker_dtable.segment_2
      Segment 3: stokke_pacing_looker_dtable.segment_3
      Campaign: stokke_pacing_looker_dtable.campaign
    row: 11
    col: 0
    width: 24
    height: 9

  # ------------------------------------------------------------ TAB: Competition
  - name: logo_competition
    type: text
    tab_name: Competition
    body_text: '<div style="display:flex;align-items:center;justify-content:center;height:100%;"><img src="https://usercentrics.com/wp-content/uploads/2020/04/Dept.svg?v=efb74c10d9daf4c6" style="height: 50px;" /></div>'
    row: 0
    col: 0
    width: 3
    height: 3
  - name: competition_title
    type: text
    tab_name: Competition
    body_text: '<div style="display:flex;justify-content:center;align-items:center;height:56px;border-radius:16px;background:#1a73e8;box-shadow:0 2px 8px rgba(26,115,232,.25);"><span style="font-family:''Google Sans'',Roboto,Arial,sans-serif;font-size:20px;font-weight:600;color:white;letter-spacing:0.3px;">Competition Dashboard</span></div>'
    row: 0
    col: 3
    width: 21
    height: 3

  - name: Segment 1
    type: filter
    tab_name: Competition
    row: 3
    col: 0
    width: 8
    height: 1

  - name: Segment 2
    type: filter
    tab_name: Competition
    row: 3
    col: 8
    width: 8
    height: 1

  - name: Segment 3
    type: filter
    tab_name: Competition
    row: 3
    col: 16
    width: 8
    height: 1

  - name: competition_is_trend
    title: "Impression Share over time"
    tab_name: Competition
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_line
    fields: [stokke_pacing_looker_dtable.date_date, stokke_pacing_looker_dtable.breakdown_1,
      stokke_pacing_looker_dtable.impression_share_avg_static_metrics]
    pivots: [stokke_pacing_looker_dtable.breakdown_1]
    fill_fields: [stokke_pacing_looker_dtable.date_date]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
    sorts: [stokke_pacing_looker_dtable.date_date, stokke_pacing_looker_dtable.breakdown_1]
    limit: 500
    column_limit: 10
    x_axis_gridlines: false
    y_axis_gridlines: true
    show_view_names: false
    point_style: none
    interpolation: linear
    show_value_labels: false
    legend_position: center
    listen:
      Account: stokke_pacing_looker_dtable.account
      Date Range: stokke_pacing_looker_dtable.date_date
      Client: stokke_pacing_looker_dtable.client
      Account ID: stokke_pacing_looker_dtable.account_id
      Segment 1: stokke_pacing_looker_dtable.segment_1
      Segment 2: stokke_pacing_looker_dtable.segment_2
      Segment 3: stokke_pacing_looker_dtable.segment_3
      Campaign: stokke_pacing_looker_dtable.campaign
      Breakdown 1: stokke_pacing_looker_dtable.breakdown_1_selector
    row: 4
    col: 0
    width: 24
    height: 8

  - name: competition_is_by_campaign
    title: "Impression Share by campaign"
    tab_name: Competition
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_bar
    fields: [stokke_pacing_looker_dtable.campaign, stokke_pacing_looker_dtable.breakdown_1,
      stokke_pacing_looker_dtable.impression_share_avg_static_metrics]
    pivots: [stokke_pacing_looker_dtable.breakdown_1]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
    sorts: [stokke_pacing_looker_dtable.impression_share_avg_static_metrics desc 0]
    limit: 10
    column_limit: 10
    show_view_names: false
    show_value_labels: false
    stacking: ''
    x_axis_gridlines: false
    y_axis_gridlines: true
    legend_position: center
    listen:
      Account: stokke_pacing_looker_dtable.account
      Date Range: stokke_pacing_looker_dtable.date_date
      Client: stokke_pacing_looker_dtable.client
      Account ID: stokke_pacing_looker_dtable.account_id
      Campaign: stokke_pacing_looker_dtable.campaign
      Breakdown 1: stokke_pacing_looker_dtable.breakdown_1_selector
    row: 11
    col: 0
    width: 24
    height: 9


  # ----------------------------------------------------------------- TAB: Pacing
  - name: logo_pacing
    type: text
    tab_name: Pacing
    body_text: '<div style="display:flex;align-items:center;justify-content:center;height:100%;"><img src="https://usercentrics.com/wp-content/uploads/2020/04/Dept.svg?v=efb74c10d9daf4c6" style="height: 50px;" /></div>'
    row: 0
    col: 0
    width: 3
    height: 3
  - name: pacing_title
    type: text
    tab_name: Pacing
    body_text: '<div style="display:flex;justify-content:center;align-items:center;height:56px;border-radius:16px;background:#1a73e8;box-shadow:0 2px 8px rgba(26,115,232,.25);"><span style="font-family:''Google Sans'',Roboto,Arial,sans-serif;font-size:20px;font-weight:600;color:white;letter-spacing:0.3px;">Pacing Dashboard</span></div>'
    row: 0
    col: 3
    width: 21
    height: 3
  - name: pacing_cost_by_bli
    title: "Cost by Budget Line Item"
    tab_name: Pacing
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_bar
    fields: [stokke_pacing_looker_dtable.budget_line_item, stokke_pacing_looker_dtable.total_cost]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
    sorts: [stokke_pacing_looker_dtable.total_cost desc]
    limit: 12
    show_view_names: false
    show_value_labels: false
    x_axis_gridlines: false
    y_axis_gridlines: true
    legend_position: center
    series_colors:
      stokke_pacing_looker_dtable.total_cost: "#1a73e8"
    listen:
      Account: stokke_pacing_looker_dtable.account
      Client: stokke_pacing_looker_dtable.client
      Account ID: stokke_pacing_looker_dtable.account_id
      Campaign: stokke_pacing_looker_dtable.campaign
      Budget Line Item: stokke_pacing_looker_dtable.budget_line_item
    row: 3
    col: 0
    width: 24
    height: 8

  - name: pacing_cost_trend
    title: "Cost over time"
    tab_name: Pacing
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_area
    fields: [stokke_pacing_looker_dtable.dynamic_date, stokke_pacing_looker_dtable.total_cost]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
    sorts: [stokke_pacing_looker_dtable.dynamic_date]
    limit: 1000
    x_axis_gridlines: false
    y_axis_gridlines: true
    show_view_names: false
    stacking: ''
    point_style: none
    interpolation: linear
    show_value_labels: false
    legend_position: center
    series_colors:
      stokke_pacing_looker_dtable.total_cost: "#1a73e8"
    listen:
      Account: stokke_pacing_looker_dtable.account
      Client: stokke_pacing_looker_dtable.client
      Account ID: stokke_pacing_looker_dtable.account_id
      Campaign: stokke_pacing_looker_dtable.campaign
      Budget Line Item: stokke_pacing_looker_dtable.budget_line_item
      Select Date Granularity: stokke_pacing_looker_dtable.date_granularity
    row: 11
    col: 0
    width: 24
    height: 8

  - name: pacing_budget_table
    title: "Budget vs Cost"
    tab_name: Pacing
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_grid
    fields: [stokke_pacing_looker_dtable.budget_line_item, stokke_pacing_looker_dtable.total_budget,
      stokke_pacing_looker_dtable.total_cost, stokke_pacing_looker_dtable.budget_utilization]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
    sorts: [stokke_pacing_looker_dtable.total_cost desc]
    limit: 500
    show_view_names: false
    show_row_numbers: false
    show_totals: true
    show_row_totals: false
    table_theme: white
    header_font_size: 12
    rows_font_size: 12
    listen:
      Account: stokke_pacing_looker_dtable.account
      Client: stokke_pacing_looker_dtable.client
      Account ID: stokke_pacing_looker_dtable.account_id
      Campaign: stokke_pacing_looker_dtable.campaign
      Budget Line Item: stokke_pacing_looker_dtable.budget_line_item
    row: 19
    col: 0
    width: 24
    height: 8

  # ------------------------------------------------------------------- TAB: DUMP
  - name: logo_dump
    type: text
    tab_name: Dump
    body_text: '<div style="display:flex;align-items:center;justify-content:center;height:100%;"><img src="https://usercentrics.com/wp-content/uploads/2020/04/Dept.svg?v=efb74c10d9daf4c6" style="height: 50px;" /></div>'
    row: 0
    col: 0
    width: 3
    height: 3
  - name: dump_title
    type: text
    tab_name: Dump
    body_text: '<div style="display:flex;justify-content:center;align-items:center;height:56px;border-radius:16px;background:#1a73e8;box-shadow:0 2px 8px rgba(26,115,232,.25);"><span style="font-family:''Google Sans'',Roboto,Arial,sans-serif;font-size:20px;font-weight:600;color:white;letter-spacing:0.3px;">Dump Tables Dashboard</span></div>'
    row: 0
    col: 3
    width: 21
    height: 3
  - name: scorecard_impressions
    title: "Impressions"
    tab_name: Dump
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: single_value
    fields: [stokke_pacing_looker_dtable.impressions_current_display,
      stokke_pacing_looker_dtable.impressions_pop_change]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
    single_value_title: "Impressions"
    show_single_value_title: true
    comparison_label: "vs previous period"
    comparison_type: change
    comparison_reverse_colors: false
    show_comparison: true
    listen:
      Account: stokke_pacing_looker_dtable.account
      Client: stokke_pacing_looker_dtable.client
      Account ID: stokke_pacing_looker_dtable.account_id
      Date Range: stokke_pacing_looker_dtable.scorecard_date_range
      Segment 1: stokke_pacing_looker_dtable.segment_1
      Segment 2: stokke_pacing_looker_dtable.segment_2
      Segment 3: stokke_pacing_looker_dtable.segment_3
      Conversion Type: stokke_pacing_looker_dtable.conversion_type
    row: 11
    col: 0
    width: 8
    height: 4

  - name: scorecard_clicks
    title: "Clicks"
    tab_name: Dump
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: single_value
    fields: [stokke_pacing_looker_dtable.clicks_current_display,
      stokke_pacing_looker_dtable.clicks_pop_change]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
    single_value_title: "Clicks"
    show_single_value_title: true
    comparison_label: "vs previous period"
    comparison_type: change
    comparison_reverse_colors: false
    show_comparison: true
    listen:
      Account: stokke_pacing_looker_dtable.account
      Client: stokke_pacing_looker_dtable.client
      Account ID: stokke_pacing_looker_dtable.account_id
      Date Range: stokke_pacing_looker_dtable.scorecard_date_range
      Segment 1: stokke_pacing_looker_dtable.segment_1
      Segment 2: stokke_pacing_looker_dtable.segment_2
      Segment 3: stokke_pacing_looker_dtable.segment_3
      Conversion Type: stokke_pacing_looker_dtable.conversion_type
    row: 11
    col: 8
    width: 8
    height: 4

  - name: scorecard_cost
    title: "Cost"
    tab_name: Dump
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: single_value
    fields: [stokke_pacing_looker_dtable.cost_current_display,
      stokke_pacing_looker_dtable.cost_pop_change]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
    single_value_title: "Cost"
    show_single_value_title: true
    comparison_label: "vs previous period"
    comparison_type: change
    comparison_reverse_colors: false
    show_comparison: true
    listen:
      Account: stokke_pacing_looker_dtable.account
      Client: stokke_pacing_looker_dtable.client
      Account ID: stokke_pacing_looker_dtable.account_id
      Date Range: stokke_pacing_looker_dtable.scorecard_date_range
      Segment 1: stokke_pacing_looker_dtable.segment_1
      Segment 2: stokke_pacing_looker_dtable.segment_2
      Segment 3: stokke_pacing_looker_dtable.segment_3
      Conversion Type: stokke_pacing_looker_dtable.conversion_type
    row: 11
    col: 16
    width: 8
    height: 4

  - name: scorecard_conversions
    title: "Conversions"
    tab_name: Dump
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: single_value
    fields: [stokke_pacing_looker_dtable.conversions_current_display,
      stokke_pacing_looker_dtable.conversions_pop_change]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
    single_value_title: "Conversions"
    show_single_value_title: true
    comparison_label: "vs previous period"
    comparison_type: change
    comparison_reverse_colors: false
    show_comparison: true
    listen:
      Account: stokke_pacing_looker_dtable.account
      Client: stokke_pacing_looker_dtable.client
      Account ID: stokke_pacing_looker_dtable.account_id
      Date Range: stokke_pacing_looker_dtable.scorecard_date_range
      Segment 1: stokke_pacing_looker_dtable.segment_1
      Segment 2: stokke_pacing_looker_dtable.segment_2
      Segment 3: stokke_pacing_looker_dtable.segment_3
      Conversion Type: stokke_pacing_looker_dtable.conversion_type
    row: 15
    col: 0
    width: 8
    height: 4

  - name: scorecard_ctr
    title: "CTR"
    tab_name: Dump
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: single_value
    fields: [stokke_pacing_looker_dtable.ctr_current_display,
      stokke_pacing_looker_dtable.ctr_pop_change]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
    single_value_title: "CTR"
    show_single_value_title: true
    comparison_label: "vs previous period"
    comparison_type: change
    comparison_reverse_colors: false
    show_comparison: true
    listen:
      Account: stokke_pacing_looker_dtable.account
      Client: stokke_pacing_looker_dtable.client
      Account ID: stokke_pacing_looker_dtable.account_id
      Date Range: stokke_pacing_looker_dtable.scorecard_date_range
      Segment 1: stokke_pacing_looker_dtable.segment_1
      Segment 2: stokke_pacing_looker_dtable.segment_2
      Segment 3: stokke_pacing_looker_dtable.segment_3
      Conversion Type: stokke_pacing_looker_dtable.conversion_type
    row: 15
    col: 8
    width: 8
    height: 4

  - name: scorecard_cpa
    title: "CPA"
    tab_name: Dump
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: single_value
    fields: [stokke_pacing_looker_dtable.cpa_current_display,
      stokke_pacing_looker_dtable.cpa_pop_change]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
    single_value_title: "CPA"
    show_single_value_title: true
    comparison_label: "vs previous period"
    comparison_type: change
    comparison_reverse_colors: false
    show_comparison: true
    listen:
      Account: stokke_pacing_looker_dtable.account
      Client: stokke_pacing_looker_dtable.client
      Account ID: stokke_pacing_looker_dtable.account_id
      Date Range: stokke_pacing_looker_dtable.scorecard_date_range
      Segment 1: stokke_pacing_looker_dtable.segment_1
      Segment 2: stokke_pacing_looker_dtable.segment_2
      Segment 3: stokke_pacing_looker_dtable.segment_3
      Conversion Type: stokke_pacing_looker_dtable.conversion_type
    row: 15
    col: 16
    width: 8
    height: 4

  - name: Dump Dimension
    type: filter
    tab_name: Dump
    row: 19
    col: 0
    width: 8
    height: 1

  - name: Dump Metric
    type: filter
    tab_name: Dump
    row: 19
    col: 8
    width: 8
    height: 1

  - name: Select Date Granularity
    type: filter
    tab_name: Dump
    row: 19
    col: 16
    width: 8
    height: 1

  - name: dump_campaign_table
    title: "Campaign dump"
    tab_name: Dump
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_grid
    fields: [stokke_pacing_looker_dtable.dynamic_date, stokke_pacing_looker_dtable.dump_selected_dimension,
      stokke_pacing_looker_dtable.dump_selected_metric, stokke_pacing_looker_dtable.cpc,
      stokke_pacing_looker_dtable.total_impressions, stokke_pacing_looker_dtable.total_cost,
      stokke_pacing_looker_dtable.total_conversions_filtered, stokke_pacing_looker_dtable.conversion_type_count,
      stokke_pacing_looker_dtable.ctr, stokke_pacing_looker_dtable.conversion_rate_filtered,
      stokke_pacing_looker_dtable.cpa_filtered, stokke_pacing_looker_dtable.roas_filtered]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
    sorts: [stokke_pacing_looker_dtable.dynamic_date, stokke_pacing_looker_dtable.dump_selected_metric desc]
    limit: 500
    show_view_names: false
    show_row_numbers: false
    show_totals: true
    show_row_totals: false
    table_theme: white
    header_font_size: 12
    rows_font_size: 12
    listen:
      Account: stokke_pacing_looker_dtable.account
      Date Range: stokke_pacing_looker_dtable.date_date
      Client: stokke_pacing_looker_dtable.client
      Account ID: stokke_pacing_looker_dtable.account_id
      Segment 1: stokke_pacing_looker_dtable.segment_1
      Segment 2: stokke_pacing_looker_dtable.segment_2
      Segment 3: stokke_pacing_looker_dtable.segment_3
      Conversion Type: stokke_pacing_looker_dtable.conversion_type_filter
      Dump Dimension: stokke_pacing_looker_dtable.dump_dimension_selector
      Dump Metric: stokke_pacing_looker_dtable.dump_metric_selector
      Select Date Granularity: stokke_pacing_looker_dtable.date_granularity
    row: 20
    col: 0
    width: 24
    height: 16

  # ----------------------------------------------------------- TAB: WoW Overview
  - name: logo_wow
    type: text
    tab_name: WoW
    body_text: '<div style="display:flex;align-items:center;justify-content:center;height:100%;"><img src="https://usercentrics.com/wp-content/uploads/2020/04/Dept.svg?v=efb74c10d9daf4c6" style="height: 50px;" /></div>'
    row: 0
    col: 0
    width: 3
    height: 3
  - name: wow_title
    type: text
    tab_name: WoW
    body_text: '<div style="display:flex;justify-content:center;align-items:center;height:56px;border-radius:16px;background:#1a73e8;box-shadow:0 2px 8px rgba(26,115,232,.25);"><span style="font-family:''Google Sans'',Roboto,Arial,sans-serif;font-size:20px;font-weight:600;color:white;letter-spacing:0.3px;">WoW Dashboard</span></div>'
    row: 0
    col: 3
    width: 21
    height: 3
  - name: Segment 1 (WoW)
    type: filter
    tab_name: WoW
    row: 3
    col: 0
    width: 6
    height: 1
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Segment 2 (WoW)
    type: filter
    tab_name: WoW
    row: 3
    col: 6
    width: 6
    height: 1
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Segment 3 (WoW)
    type: filter
    tab_name: WoW
    row: 3
    col: 12
    width: 6
    height: 1
    ui_config:
      type: dropdown_menu
      display: inline

  - name: Campaign
    type: filter
    tab_name: WoW
    row: 3
    col: 18
    width: 6
    height: 1
    ui_config:
      type: dropdown_menu
      display: inline

  - name: wow_overview
    title: "WoW Overview"
    tab_name: WoW
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_grid
    fields: [stokke_pacing_looker_dtable.publisher, stokke_pacing_looker_dtable.week_start_date,
      stokke_pacing_looker_dtable.week_end_date, stokke_pacing_looker_dtable.total_cost,
      stokke_pacing_looker_dtable.total_clicks, stokke_pacing_looker_dtable.total_impressions,
      stokke_pacing_looker_dtable.cpc, stokke_pacing_looker_dtable.ctr,
      stokke_pacing_looker_dtable.total_conversions_measure, stokke_pacing_looker_dtable.conversion_rate,
      stokke_pacing_looker_dtable.roas]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
    sorts: [stokke_pacing_looker_dtable.week_start_date desc]
    limit: 500
    show_view_names: false
    show_row_numbers: false
    show_totals: true
    show_row_totals: false
    table_theme: white
    header_font_size: 12
    rows_font_size: 12
    listen:
      Account: stokke_pacing_looker_dtable.account
      Date Range: stokke_pacing_looker_dtable.date_date
      Client: stokke_pacing_looker_dtable.client
      Account ID: stokke_pacing_looker_dtable.account_id
      Segment 1 (WoW): stokke_pacing_looker_dtable.segment_1
      Segment 2 (WoW): stokke_pacing_looker_dtable.segment_2
      Segment 3 (WoW): stokke_pacing_looker_dtable.segment_3
      Campaign: stokke_pacing_looker_dtable.campaign
    row: 4
    col: 0
    width: 24
    height: 8

  - name: wow_deltas
    title: "WoW Overview — % change vs previous week"
    tab_name: WoW
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_grid
    fields: [stokke_pacing_looker_dtable.iso_week_label, stokke_pacing_looker_dtable.week_start_date,
      stokke_pacing_looker_dtable.week_end_date, stokke_pacing_looker_dtable.total_cost,
      stokke_pacing_looker_dtable.total_clicks, stokke_pacing_looker_dtable.total_impressions,
      stokke_pacing_looker_dtable.cpc, stokke_pacing_looker_dtable.ctr,
      stokke_pacing_looker_dtable.total_conversions_measure]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
    dynamic_fields:
    - table_calculation: pct_spend
      label: "% Δ Spend"
      expression: "(${stokke_pacing_looker_dtable.total_cost} - offset(${stokke_pacing_looker_dtable.total_cost},\
        \ 1)) / offset(${stokke_pacing_looker_dtable.total_cost}, 1)"
      value_format_name: percent_2
      _kind_hint: measure
      _type_hint: number
    - table_calculation: pct_clicks
      label: "% Δ Clicks"
      expression: "(${stokke_pacing_looker_dtable.total_clicks} - offset(${stokke_pacing_looker_dtable.total_clicks},\
        \ 1)) / offset(${stokke_pacing_looker_dtable.total_clicks}, 1)"
      value_format_name: percent_2
      _kind_hint: measure
      _type_hint: number
    - table_calculation: pct_impressions
      label: "% Δ Impressions"
      expression: "(${stokke_pacing_looker_dtable.total_impressions} - offset(${stokke_pacing_looker_dtable.total_impressions},\
        \ 1)) / offset(${stokke_pacing_looker_dtable.total_impressions}, 1)"
      value_format_name: percent_2
      _kind_hint: measure
      _type_hint: number
    - table_calculation: pct_cpc
      label: "% Δ CPC"
      expression: "(${stokke_pacing_looker_dtable.cpc} - offset(${stokke_pacing_looker_dtable.cpc},\
        \ 1)) / offset(${stokke_pacing_looker_dtable.cpc}, 1)"
      value_format_name: percent_2
      _kind_hint: measure
      _type_hint: number
    - table_calculation: pct_ctr
      label: "% Δ CTR"
      expression: "(${stokke_pacing_looker_dtable.ctr} - offset(${stokke_pacing_looker_dtable.ctr},\
        \ 1)) / offset(${stokke_pacing_looker_dtable.ctr}, 1)"
      value_format_name: percent_2
      _kind_hint: measure
      _type_hint: number
    - table_calculation: pct_conversions
      label: "% Δ Conversions"
      expression: "(${stokke_pacing_looker_dtable.total_conversions_measure} - offset(${stokke_pacing_looker_dtable.total_conversions_measure},\
        \ 1)) / offset(${stokke_pacing_looker_dtable.total_conversions_measure}, 1)"
      value_format_name: percent_2
      _kind_hint: measure
      _type_hint: number
    sorts: [stokke_pacing_looker_dtable.week_start_date desc]
    limit: 100
    show_view_names: false
    show_row_numbers: false
    show_totals: false
    show_row_totals: false
    table_theme: white
    header_font_size: 12
    rows_font_size: 12
    listen:
      Account: stokke_pacing_looker_dtable.account
      Date Range: stokke_pacing_looker_dtable.date_date
      Client: stokke_pacing_looker_dtable.client
      Account ID: stokke_pacing_looker_dtable.account_id
      Segment 1 (WoW): stokke_pacing_looker_dtable.segment_1
      Segment 2 (WoW): stokke_pacing_looker_dtable.segment_2
      Segment 3 (WoW): stokke_pacing_looker_dtable.segment_3
      Campaign: stokke_pacing_looker_dtable.campaign
    row: 12
    col: 0
    width: 24
    height: 10

  - name: wow_by_segment
    title: "WoW Overview by Segment"
    tab_name: WoW
    type: looker_grid
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    fields: [stokke_pacing_looker_dtable.breakdown_1, stokke_pacing_looker_dtable.iso_week_label,
      stokke_pacing_looker_dtable.week_start_date, stokke_pacing_looker_dtable.week_end_date,
      stokke_pacing_looker_dtable.total_cost, stokke_pacing_looker_dtable.total_clicks,
      stokke_pacing_looker_dtable.total_impressions, stokke_pacing_looker_dtable.cpc,
      stokke_pacing_looker_dtable.ctr, stokke_pacing_looker_dtable.total_conversions_measure,
      stokke_pacing_looker_dtable.conversion_rate, stokke_pacing_looker_dtable.cpa,
      stokke_pacing_looker_dtable.roas]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
    sorts: [stokke_pacing_looker_dtable.breakdown_1, stokke_pacing_looker_dtable.week_start_date desc]
    limit: 500
    show_view_names: false
    show_row_numbers: false
    show_totals: true
    show_row_totals: false
    table_theme: white
    header_font_size: 12
    rows_font_size: 12
    listen:
      Account: stokke_pacing_looker_dtable.account
      Date Range: stokke_pacing_looker_dtable.date_date
      Client: stokke_pacing_looker_dtable.client
      Account ID: stokke_pacing_looker_dtable.account_id
      Segment 1 (WoW): stokke_pacing_looker_dtable.segment_1
      Segment 2 (WoW): stokke_pacing_looker_dtable.segment_2
      Segment 3 (WoW): stokke_pacing_looker_dtable.segment_3
      Campaign: stokke_pacing_looker_dtable.campaign
      Breakdown 1: stokke_pacing_looker_dtable.breakdown_1_selector
    row: 22
    col: 0
    width: 24
    height: 12

  # ------------------------------------------------------------------- TAB: Docs
  - name: logo_docs
    type: text
    tab_name: Docs
    body_text: '<div style="display:flex;align-items:center;justify-content:center;height:100%;"><img src="https://usercentrics.com/wp-content/uploads/2020/04/Dept.svg?v=efb74c10d9daf4c6" style="height: 50px;" /></div>'
    row: 0
    col: 0
    width: 3
    height: 3
  - name: docs_title
    type: text
    tab_name: Docs
    body_text: '<div style="display:flex;justify-content:center;align-items:center;height:56px;border-radius:16px;background:#1a73e8;box-shadow:0 2px 8px rgba(26,115,232,.25);"><span style="font-family:''Google Sans'',Roboto,Arial,sans-serif;font-size:20px;font-weight:600;color:white;letter-spacing:0.3px;">Campaign & Budget Dashboard</span></div>'
    row: 0
    col: 3
    width: 21
    height: 3
  - name: docs_campaign_dimensions
    title: "Campaign Dimensions Doc"
    tab_name: Docs
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_grid
    fields: [stokke_pacing_looker_dtable.account, stokke_pacing_looker_dtable.campaign,
      stokke_pacing_looker_dtable.segment_1, stokke_pacing_looker_dtable.segment_2,
      stokke_pacing_looker_dtable.segment_3, stokke_pacing_looker_dtable.budget_line_item,
      stokke_pacing_looker_dtable.total_budget]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
    sorts: [stokke_pacing_looker_dtable.account, stokke_pacing_looker_dtable.campaign]
    limit: 500
    show_view_names: false
    show_row_numbers: false
    show_totals: false
    show_row_totals: false
    table_theme: white
    header_font_size: 12
    rows_font_size: 12
    listen:
      Account: stokke_pacing_looker_dtable.account
      Date Range: stokke_pacing_looker_dtable.date_date
      Client: stokke_pacing_looker_dtable.client
      Account ID: stokke_pacing_looker_dtable.account_id
      Segment 1: stokke_pacing_looker_dtable.segment_1
      Segment 2: stokke_pacing_looker_dtable.segment_2
      Segment 3: stokke_pacing_looker_dtable.segment_3
      Campaign: stokke_pacing_looker_dtable.campaign
      Budget Line Item: stokke_pacing_looker_dtable.budget_line_item
    row: 3
    col: 0
    width: 24
    height: 8

  - name: docs_budget_line_item
    title: "Budget Line Item Doc"
    tab_name: Docs
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_grid
    fields: [stokke_pacing_looker_dtable.date_year, stokke_pacing_looker_dtable.total_budget,
      stokke_pacing_looker_dtable.total_cost, stokke_pacing_looker_dtable.budget_utilization]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
    sorts: [stokke_pacing_looker_dtable.date_year desc]
    limit: 100
    show_view_names: false
    show_row_numbers: false
    show_totals: true
    show_row_totals: false
    table_theme: white
    header_font_size: 12
    rows_font_size: 12
    listen:
      Account: stokke_pacing_looker_dtable.account
      Client: stokke_pacing_looker_dtable.client
      Account ID: stokke_pacing_looker_dtable.account_id
      Campaign: stokke_pacing_looker_dtable.campaign
      Budget Line Item: stokke_pacing_looker_dtable.budget_line_item
    row: 11
    col: 0
    width: 24
    height: 7

  - name: dumptable2_wow_performance
    title: "WoW Performance"
    tab_name: Dump
    type: looker_grid
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    fields: [stokke_pacing_looker_dtable.publisher, stokke_pacing_looker_dtable.week_start_date,
      stokke_pacing_looker_dtable.week_end_date, stokke_pacing_looker_dtable.total_cost,
      stokke_pacing_looker_dtable.total_clicks, stokke_pacing_looker_dtable.total_impressions,
      stokke_pacing_looker_dtable.cpc, stokke_pacing_looker_dtable.ctr,
      stokke_pacing_looker_dtable.total_conversions_measure, stokke_pacing_looker_dtable.conversion_rate,
      stokke_pacing_looker_dtable.cpa, stokke_pacing_looker_dtable.roas]
    filters:
      stokke_pacing_looker_dtable.granularity: "AdGroup"
    sorts: [stokke_pacing_looker_dtable.week_start_date desc]
    limit: 500
    show_view_names: false
    show_row_numbers: false
    show_totals: true
    show_row_totals: false
    table_theme: white
    header_font_size: 12
    rows_font_size: 12
    listen:
      Account: stokke_pacing_looker_dtable.account
      Date Range: stokke_pacing_looker_dtable.date_date
      Client: stokke_pacing_looker_dtable.client
      Account ID: stokke_pacing_looker_dtable.account_id
      Segment 1: stokke_pacing_looker_dtable.segment_1
      Segment 2: stokke_pacing_looker_dtable.segment_2
      Segment 3: stokke_pacing_looker_dtable.segment_3
      Campaign: stokke_pacing_looker_dtable.campaign
    row: 36
    col: 0
    width: 24
    height: 10
