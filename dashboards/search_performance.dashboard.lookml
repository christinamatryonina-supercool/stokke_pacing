---
- dashboard: search_performance
  title: "Stokke · Search · Performance"
  description: "Port of the Data Studio 'Search Template' report — pages Conversion, Traffic, Targeting, Creative and Competition."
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

  # ===========================================================================
  # Filter bar (replaces the Data Studio control row)
  # ===========================================================================
  filters:

  - name: Account
    title: Account
    type: field_filter
    default_value: ''
    allow_multiple_values: true
    required: false
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    listens_to_filters: []
    field: stokke_pacing_looker_dtable.account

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
      display: overflow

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
      display: overflow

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
      display: overflow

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
      display: overflow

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
      display: overflow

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
      display: overflow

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
      display: overflow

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
      display: overflow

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
      display: overflow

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
      display: overflow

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
      display: overflow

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
      display: overflow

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
      display: overflow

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
      display: overflow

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
      display: overflow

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
      display: overflow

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
      display: overflow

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
      display: overflow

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
      display: overflow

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
      display: overflow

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
      display: overflow

  # ===========================================================================
  # Elements
  # ===========================================================================
  elements:

  # ------------------------------------------------------------- TAB: Conversion
  - name: nav_conversion_0
    type: text
    tab_name: Conversion
    body_text: '<div style="font-family:''Google Sans'',Roboto,Arial,sans-serif;font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#3c4043;padding:4px 8px;overflow:hidden;white-space:nowrap;"><img src="https://usercentrics.com/wp-content/uploads/2020/04/Dept.svg?v=efb74c10d9daf4c6" style="height: 24px; vertical-align: middle; margin-right: 8px;" />Search Performance</div>'
    row: 0
    col: 0
    width: 4
    height: 2

  - name: nav_conversion_1
    type: button
    tab_name: Conversion
    rich_content_json: '{"text": "Conversion","description": "Conversion","href": "","targetTabName": "Conversion","newTab": false,"alignment": "left","size": "medium","style": "FILLED","color": "#1A73E8"}'
    row: 2
    col: 0
    width: 4
    height: 1

  - name: nav_conversion_2
    type: button
    tab_name: Conversion
    rich_content_json: '{"text": "Traffic","description": "Traffic","href": "","targetTabName": "Traffic","newTab": false,"alignment": "left","size": "medium","style": "TRANSPARENT","color": "#3C4043"}'
    row: 3
    col: 0
    width: 4
    height: 1

  - name: nav_conversion_3
    type: button
    tab_name: Conversion
    rich_content_json: '{"text": "Targeting","description": "Targeting","href": "","targetTabName": "Targeting","newTab": false,"alignment": "left","size": "medium","style": "TRANSPARENT","color": "#3C4043"}'
    row: 4
    col: 0
    width: 4
    height: 1

  - name: nav_conversion_4
    type: button
    tab_name: Conversion
    rich_content_json: '{"text": "Creative","description": "Creative","href": "","targetTabName": "Creative","newTab": false,"alignment": "left","size": "medium","style": "TRANSPARENT","color": "#3C4043"}'
    row: 5
    col: 0
    width: 4
    height: 1

  - name: nav_conversion_5
    type: button
    tab_name: Conversion
    rich_content_json: '{"text": "Competition","description": "Competition","href": "","targetTabName": "Competition","newTab": false,"alignment": "left","size": "medium","style": "TRANSPARENT","color": "#3C4043"}'
    row: 6
    col: 0
    width: 4
    height: 1

  - name: nav_conversion_6
    type: button
    tab_name: Conversion
    rich_content_json: '{"text": "Operations","description": "Operations","href": "/dashboards/stokke_pacing::search_operations","newTab": false,"alignment": "left","size": "medium","style": "OUTLINED","color": "#3C4043"}'
    row: 7
    col: 0
    width: 4
    height: 1

  - name: conversion_title
    type: text
    tab_name: Conversion
    body_text: '<div style="display:flex;justify-content:center;align-items:center;height:56px;border-radius:16px;background:#1a73e8;box-shadow:0 2px 8px rgba(26,115,232,.25);"><span style="font-family:''Google Sans'',Roboto,Arial,sans-serif;font-size:20px;font-weight:600;color:white;letter-spacing:0.3px;">Conversion Dashboard</span></div>'
    row: 0
    col: 4
    width: 20
    height: 2

  - name: conversion_trend
    title: "Performance over time"
    tab_name: Conversion
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_column
    fields: [stokke_pacing_looker_dtable.dynamic_date, stokke_pacing_looker_dtable.metric_1,
      stokke_pacing_looker_dtable.metric_2]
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
      Segment 1: stokke_pacing_looker_dtable.segment_1
      Segment 2: stokke_pacing_looker_dtable.segment_2
      Segment 3: stokke_pacing_looker_dtable.segment_3
      Campaign: stokke_pacing_looker_dtable.campaign
      Conversion Type: stokke_pacing_looker_dtable.conversion_type
      Select 1st Metric: stokke_pacing_looker_dtable.metric_1_selector
      Select 2nd Metric: stokke_pacing_looker_dtable.metric_2_selector
      Select Date Granularity: stokke_pacing_looker_dtable.date_granularity
    row: 3
    col: 4
    width: 20
    height: 8

  - name: Select 1st Metric
    type: filter
    tab_name: Conversion
    row: 2
    col: 4
    width: 6
    height: 1

  - name: Select 2nd Metric
    type: filter
    tab_name: Conversion
    row: 2
    col: 10
    width: 6
    height: 1

  - name: Select 1st Metric (Breakdown)
    type: filter
    tab_name: Conversion
    row: 11
    col: 0
    width: 8
    height: 1

  - name: Breakdown 1
    type: filter
    tab_name: Conversion
    row: 11
    col: 8
    width: 8
    height: 1

  - name: Breakdown 2
    type: filter
    tab_name: Conversion
    row: 11
    col: 16
    width: 8
    height: 1

  - name: conversion_breakdown_vs
    title: "Breakdown Comparison"
    tab_name: Conversion
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_bar
    fields: [stokke_pacing_looker_dtable.breakdown_1, stokke_pacing_looker_dtable.breakdown_2,
      stokke_pacing_looker_dtable.metric_conv_s2]
    pivots: [stokke_pacing_looker_dtable.breakdown_2]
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
    listen:
      Account: stokke_pacing_looker_dtable.account
      Date Range: stokke_pacing_looker_dtable.date_date
      Segment 1: stokke_pacing_looker_dtable.segment_1
      Segment 2: stokke_pacing_looker_dtable.segment_2
      Segment 3: stokke_pacing_looker_dtable.segment_3
      Campaign: stokke_pacing_looker_dtable.campaign
      Conversion Type: stokke_pacing_looker_dtable.conversion_type
      Select 1st Metric (Breakdown): stokke_pacing_looker_dtable.metric_selector_conv_s2
      Breakdown 1: stokke_pacing_looker_dtable.breakdown_1_selector
      Breakdown 2: stokke_pacing_looker_dtable.breakdown_2_selector
    row: 12
    col: 0
    width: 24
    height: 8

  - name: Select 1st Metric (Top Campaigns)
    type: filter
    tab_name: Conversion
    row: 20
    col: 0
    width: 8
    height: 1

  - name: Breakdown (Over Time)
    type: filter
    tab_name: Conversion
    row: 20
    col: 8
    width: 8
    height: 1

  - name: conversion_by_campaign
    title: "Breakdown Over Time"
    tab_name: Conversion
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_column
    fields: [stokke_pacing_looker_dtable.dynamic_date, stokke_pacing_looker_dtable.breakdown_1,
      stokke_pacing_looker_dtable.metric_conv_s3]
    pivots: [stokke_pacing_looker_dtable.breakdown_1]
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
    listen:
      Account: stokke_pacing_looker_dtable.account
      Date Range: stokke_pacing_looker_dtable.date_date
      Segment 1: stokke_pacing_looker_dtable.segment_1
      Segment 2: stokke_pacing_looker_dtable.segment_2
      Segment 3: stokke_pacing_looker_dtable.segment_3
      Campaign: stokke_pacing_looker_dtable.campaign
      Conversion Type: stokke_pacing_looker_dtable.conversion_type
      Select 1st Metric (Top Campaigns): stokke_pacing_looker_dtable.metric_selector_conv_s3
      Select Date Granularity: stokke_pacing_looker_dtable.date_granularity
      Breakdown (Over Time): stokke_pacing_looker_dtable.breakdown_dimension_overtime_selector
    row: 21
    col: 0
    width: 24
    height: 8

  # ---------------------------------------------------------------- TAB: Traffic
  - name: nav_traffic_0
    type: text
    tab_name: Traffic
    body_text: '<div style="font-family:''Google Sans'',Roboto,Arial,sans-serif;font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#3c4043;padding:4px 8px;overflow:hidden;white-space:nowrap;"><img src="https://usercentrics.com/wp-content/uploads/2020/04/Dept.svg?v=efb74c10d9daf4c6" style="height: 24px; vertical-align: middle; margin-right: 8px;" />Search Performance</div>'
    row: 0
    col: 0
    width: 4
    height: 2

  - name: nav_traffic_1
    type: button
    tab_name: Traffic
    rich_content_json: '{"text": "Conversion","description": "Conversion","href": "","targetTabName": "Conversion","newTab": false,"alignment": "left","size": "medium","style": "TRANSPARENT","color": "#3C4043"}'
    row: 2
    col: 0
    width: 4
    height: 1

  - name: nav_traffic_2
    type: button
    tab_name: Traffic
    rich_content_json: '{"text": "Traffic","description": "Traffic","href": "","targetTabName": "Traffic","newTab": false,"alignment": "left","size": "medium","style": "FILLED","color": "#1A73E8"}'
    row: 3
    col: 0
    width: 4
    height: 1

  - name: nav_traffic_3
    type: button
    tab_name: Traffic
    rich_content_json: '{"text": "Targeting","description": "Targeting","href": "","targetTabName": "Targeting","newTab": false,"alignment": "left","size": "medium","style": "TRANSPARENT","color": "#3C4043"}'
    row: 4
    col: 0
    width: 4
    height: 1

  - name: nav_traffic_4
    type: button
    tab_name: Traffic
    rich_content_json: '{"text": "Creative","description": "Creative","href": "","targetTabName": "Creative","newTab": false,"alignment": "left","size": "medium","style": "TRANSPARENT","color": "#3C4043"}'
    row: 5
    col: 0
    width: 4
    height: 1

  - name: nav_traffic_5
    type: button
    tab_name: Traffic
    rich_content_json: '{"text": "Competition","description": "Competition","href": "","targetTabName": "Competition","newTab": false,"alignment": "left","size": "medium","style": "TRANSPARENT","color": "#3C4043"}'
    row: 6
    col: 0
    width: 4
    height: 1

  - name: nav_traffic_6
    type: button
    tab_name: Traffic
    rich_content_json: '{"text": "Operations","description": "Operations","href": "/dashboards/stokke_pacing::search_operations","newTab": false,"alignment": "left","size": "medium","style": "OUTLINED","color": "#3C4043"}'
    row: 7
    col: 0
    width: 4
    height: 1

  - name: traffic_title
    type: text
    tab_name: Traffic
    body_text: '<div style="display:flex;justify-content:center;align-items:center;height:56px;border-radius:16px;background:#1a73e8;box-shadow:0 2px 8px rgba(26,115,232,.25);"><span style="font-family:''Google Sans'',Roboto,Arial,sans-serif;font-size:20px;font-weight:600;color:white;letter-spacing:0.3px;">Traffic Dashboard</span></div>'
    row: 0
    col: 4
    width: 20
    height: 2

  - name: Select 1st Metric (Traffic Trend)
    type: filter
    tab_name: Traffic
    row: 1
    col: 4
    width: 6
    height: 1

  - name: traffic_trend
    title: "Clicks & CTR over time"
    tab_name: Traffic
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_column
    fields: [stokke_pacing_looker_dtable.dynamic_date, stokke_pacing_looker_dtable.traffic_trend_breakdown_1,
      stokke_pacing_looker_dtable.traffic_trend_breakdown_2, stokke_pacing_looker_dtable.total_clicks,
      stokke_pacing_looker_dtable.traffic_trend_metric_2_selectable]
    pivots: [stokke_pacing_looker_dtable.traffic_trend_breakdown_1, stokke_pacing_looker_dtable.traffic_trend_breakdown_2]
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
      stokke_pacing_looker_dtable.traffic_trend_metric_2_selectable: line
    series_colors:
      stokke_pacing_looker_dtable.total_clicks: "#f4a142"
      stokke_pacing_looker_dtable.traffic_trend_metric_2_selectable: "#1a73e8"
    value_format: '[>=1000000]0.0,,"M";[>=1000]0.0,"K";#,##0'
    listen:
      Account: stokke_pacing_looker_dtable.account
      Date Range: stokke_pacing_looker_dtable.date_date
      Segment 1: stokke_pacing_looker_dtable.segment_1
      Segment 2: stokke_pacing_looker_dtable.segment_2
      Segment 3: stokke_pacing_looker_dtable.segment_3
      Conversion Type: stokke_pacing_looker_dtable.conversion_type
      Select Date Granularity: stokke_pacing_looker_dtable.date_granularity
      Traffic Trend Breakdown 1: stokke_pacing_looker_dtable.traffic_trend_breakdown_1_selector
      Traffic Trend Breakdown 2: stokke_pacing_looker_dtable.traffic_trend_breakdown_2_selector
      Traffic Trend 2nd Metric: stokke_pacing_looker_dtable.traffic_trend_metric_2_selector
    row: 2
    col: 4
    width: 20
    height: 8

  - name: Traffic Trend Breakdown 1
    type: filter
    tab_name: Traffic
    row: 1
    col: 4
    width: 6
    height: 1

  - name: Traffic Trend Breakdown 2
    type: filter
    tab_name: Traffic
    row: 1
    col: 10
    width: 6
    height: 1

  - name: Traffic Trend 2nd Metric
    type: filter
    tab_name: Traffic
    row: 1
    col: 16
    width: 6
    height: 1

  - name: Select 1st Metric (Traffic Breakdown)
    type: filter
    tab_name: Traffic
    row: 9
    col: 4
    width: 6
    height: 1

  - name: traffic_breakdown_vs
    title: "Clicks — Breakdown 1 vs Breakdown 2"
    tab_name: Traffic
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_bar
    fields: [stokke_pacing_looker_dtable.breakdown_1, stokke_pacing_looker_dtable.breakdown_2,
      stokke_pacing_looker_dtable.traffic_breakdown_metric_1]
    pivots: [stokke_pacing_looker_dtable.breakdown_2]
    sorts: [stokke_pacing_looker_dtable.traffic_breakdown_metric_1 desc 0]
    limit: 25
    column_limit: 12
    stacking: normal
    show_view_names: false
    show_value_labels: false
    legend_position: center
    x_axis_gridlines: false
    y_axis_gridlines: true
    listen:
      Account: stokke_pacing_looker_dtable.account
      Date Range: stokke_pacing_looker_dtable.date_date
      Segment 1: stokke_pacing_looker_dtable.segment_1
      Segment 2: stokke_pacing_looker_dtable.segment_2
      Segment 3: stokke_pacing_looker_dtable.segment_3
      Select Date Granularity: stokke_pacing_looker_dtable.date_granularity
      Select 1st Metric (Traffic Breakdown): stokke_pacing_looker_dtable.traffic_breakdown_metric_selector
      Breakdown 1: stokke_pacing_looker_dtable.breakdown_1_selector
      Breakdown 2: stokke_pacing_looker_dtable.breakdown_2_selector
    row: 10
    col: 0
    width: 24
    height: 8

  - name: Select 1st Metric (Traffic Campaign)
    type: filter
    tab_name: Traffic
    row: 17
    col: 4
    width: 6
    height: 1

  - name: Clicks by campaign (Dimension)
    type: filter
    tab_name: Traffic
    row: 17
    col: 10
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
    listen:
      Account: stokke_pacing_looker_dtable.account
      Date Range: stokke_pacing_looker_dtable.date_date
      Segment 1: stokke_pacing_looker_dtable.segment_1
      Segment 2: stokke_pacing_looker_dtable.segment_2
      Segment 3: stokke_pacing_looker_dtable.segment_3
      Select Date Granularity: stokke_pacing_looker_dtable.date_granularity
      Conversion Type: stokke_pacing_looker_dtable.conversion_type
      Select 1st Metric (Traffic Campaign): stokke_pacing_looker_dtable.traffic_campaign_metric_selector
      Clicks by campaign (Dimension): stokke_pacing_looker_dtable.traffic_by_campaign_dimension_selector
    row: 18
    col: 0
    width: 24
    height: 8

  # -------------------------------------------------------------- TAB: Targeting
  - name: nav_targeting_0
    type: text
    tab_name: Targeting
    body_text: '<div style="font-family:''Google Sans'',Roboto,Arial,sans-serif;font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#3c4043;padding:4px 8px;overflow:hidden;white-space:nowrap;"><img src="https://usercentrics.com/wp-content/uploads/2020/04/Dept.svg?v=efb74c10d9daf4c6" style="height: 24px; vertical-align: middle; margin-right: 8px;" />Search Performance</div>'
    row: 0
    col: 0
    width: 4
    height: 2

  - name: nav_targeting_1
    type: button
    tab_name: Targeting
    rich_content_json: '{"text": "Conversion","description": "Conversion","href": "","targetTabName": "Conversion","newTab": false,"alignment": "left","size": "medium","style": "TRANSPARENT","color": "#3C4043"}'
    row: 2
    col: 0
    width: 4
    height: 1

  - name: nav_targeting_2
    type: button
    tab_name: Targeting
    rich_content_json: '{"text": "Traffic","description": "Traffic","href": "","targetTabName": "Traffic","newTab": false,"alignment": "left","size": "medium","style": "TRANSPARENT","color": "#3C4043"}'
    row: 3
    col: 0
    width: 4
    height: 1

  - name: nav_targeting_3
    type: button
    tab_name: Targeting
    rich_content_json: '{"text": "Targeting","description": "Targeting","href": "","targetTabName": "Targeting","newTab": false,"alignment": "left","size": "medium","style": "FILLED","color": "#1A73E8"}'
    row: 4
    col: 0
    width: 4
    height: 1

  - name: nav_targeting_4
    type: button
    tab_name: Targeting
    rich_content_json: '{"text": "Creative","description": "Creative","href": "","targetTabName": "Creative","newTab": false,"alignment": "left","size": "medium","style": "TRANSPARENT","color": "#3C4043"}'
    row: 5
    col: 0
    width: 4
    height: 1

  - name: nav_targeting_5
    type: button
    tab_name: Targeting
    rich_content_json: '{"text": "Competition","description": "Competition","href": "","targetTabName": "Competition","newTab": false,"alignment": "left","size": "medium","style": "TRANSPARENT","color": "#3C4043"}'
    row: 6
    col: 0
    width: 4
    height: 1

  - name: nav_targeting_6
    type: button
    tab_name: Targeting
    rich_content_json: '{"text": "Operations","description": "Operations","href": "/dashboards/stokke_pacing::search_operations","newTab": false,"alignment": "left","size": "medium","style": "OUTLINED","color": "#3C4043"}'
    row: 7
    col: 0
    width: 4
    height: 1

  - name: targeting_title
    type: text
    tab_name: Targeting
    body_text: '<div style="display:flex;justify-content:center;align-items:center;height:56px;border-radius:16px;background:#1a73e8;box-shadow:0 2px 8px rgba(26,115,232,.25);"><span style="font-family:''Google Sans'',Roboto,Arial,sans-serif;font-size:20px;font-weight:600;color:white;letter-spacing:0.3px;">Targeting Dashboard</span></div>'
    row: 0
    col: 4
    width: 20
    height: 2

  - name: Select 1st Metric (Targeting Trend)
    type: filter
    tab_name: Targeting
    row: 1
    col: 4
    width: 6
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
      Select Date Granularity: stokke_pacing_looker_dtable.date_granularity
      Keyword: stokke_pacing_looker_dtable.keyword
      Select 1st Metric (Targeting Trend): stokke_pacing_looker_dtable.targeting_trend_metric_selector
    row: 2
    col: 4
    width: 20
    height: 8

  - name: Keyword (Text)
    type: filter
    tab_name: Targeting
    row: 9
    col: 4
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
      Select Date Granularity: stokke_pacing_looker_dtable.date_granularity
      Segment 1: stokke_pacing_looker_dtable.segment_1
      Segment 2: stokke_pacing_looker_dtable.segment_2
      Segment 3: stokke_pacing_looker_dtable.segment_3
      Campaign: stokke_pacing_looker_dtable.campaign
      Keyword (Text): stokke_pacing_looker_dtable.keyword
    row: 10
    col: 0
    width: 24
    height: 9

  - name: Ad Group
    type: filter
    tab_name: Targeting
    row: 18
    col: 0
    width: 8
    height: 1

  - name: Select 1st Metric (Targeting Search)
    type: filter
    tab_name: Targeting
    row: 18
    col: 4
    width: 6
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
      Select Date Granularity: stokke_pacing_looker_dtable.date_granularity
      Campaign: stokke_pacing_looker_dtable.campaign
      Ad Group: stokke_pacing_looker_dtable.ad_group
      Keyword: stokke_pacing_looker_dtable.keyword
      Select 1st Metric (Targeting Search): stokke_pacing_looker_dtable.targeting_search_metric_selector
    row: 19
    col: 0
    width: 24
    height: 9

  # --------------------------------------------------------------- TAB: Creative
  - name: nav_creative_0
    type: text
    tab_name: Creative
    body_text: '<div style="font-family:''Google Sans'',Roboto,Arial,sans-serif;font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#3c4043;padding:4px 8px;overflow:hidden;white-space:nowrap;"><img src="https://usercentrics.com/wp-content/uploads/2020/04/Dept.svg?v=efb74c10d9daf4c6" style="height: 24px; vertical-align: middle; margin-right: 8px;" />Search Performance</div>'
    row: 0
    col: 0
    width: 4
    height: 2

  - name: nav_creative_1
    type: button
    tab_name: Creative
    rich_content_json: '{"text": "Conversion","description": "Conversion","href": "","targetTabName": "Conversion","newTab": false,"alignment": "left","size": "medium","style": "TRANSPARENT","color": "#3C4043"}'
    row: 2
    col: 0
    width: 4
    height: 1

  - name: nav_creative_2
    type: button
    tab_name: Creative
    rich_content_json: '{"text": "Traffic","description": "Traffic","href": "","targetTabName": "Traffic","newTab": false,"alignment": "left","size": "medium","style": "TRANSPARENT","color": "#3C4043"}'
    row: 3
    col: 0
    width: 4
    height: 1

  - name: nav_creative_3
    type: button
    tab_name: Creative
    rich_content_json: '{"text": "Targeting","description": "Targeting","href": "","targetTabName": "Targeting","newTab": false,"alignment": "left","size": "medium","style": "TRANSPARENT","color": "#3C4043"}'
    row: 4
    col: 0
    width: 4
    height: 1

  - name: nav_creative_4
    type: button
    tab_name: Creative
    rich_content_json: '{"text": "Creative","description": "Creative","href": "","targetTabName": "Creative","newTab": false,"alignment": "left","size": "medium","style": "FILLED","color": "#1A73E8"}'
    row: 5
    col: 0
    width: 4
    height: 1

  - name: nav_creative_5
    type: button
    tab_name: Creative
    rich_content_json: '{"text": "Competition","description": "Competition","href": "","targetTabName": "Competition","newTab": false,"alignment": "left","size": "medium","style": "TRANSPARENT","color": "#3C4043"}'
    row: 6
    col: 0
    width: 4
    height: 1

  - name: nav_creative_6
    type: button
    tab_name: Creative
    rich_content_json: '{"text": "Operations","description": "Operations","href": "/dashboards/stokke_pacing::search_operations","newTab": false,"alignment": "left","size": "medium","style": "OUTLINED","color": "#3C4043"}'
    row: 7
    col: 0
    width: 4
    height: 1

  - name: creative_title
    type: text
    tab_name: Creative
    body_text: '<div style="display:flex;justify-content:center;align-items:center;height:56px;border-radius:16px;background:#1a73e8;box-shadow:0 2px 8px rgba(26,115,232,.25);"><span style="font-family:''Google Sans'',Roboto,Arial,sans-serif;font-size:20px;font-weight:600;color:white;letter-spacing:0.3px;">Creative Dashboard</span></div>'
    row: 0
    col: 4
    width: 20
    height: 2

  - name: creative_clicks_ctr
    title: "Clicks & CTR"
    tab_name: Creative
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_column
    fields: [stokke_pacing_looker_dtable.dynamic_date, stokke_pacing_looker_dtable.total_clicks,
      stokke_pacing_looker_dtable.ctr]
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
      Segment 1: stokke_pacing_looker_dtable.segment_1
      Segment 2: stokke_pacing_looker_dtable.segment_2
      Segment 3: stokke_pacing_looker_dtable.segment_3
      Campaign: stokke_pacing_looker_dtable.campaign
      Select Date Granularity: stokke_pacing_looker_dtable.date_granularity
    row: 1
    col: 4
    width: 20
    height: 8

  - name: creative_lost_is_rank
    title: "Search Lost IS (Rank) by campaign"
    tab_name: Creative
    model: stokke_pacing
    explore: stokke_pacing_looker_dtable
    type: looker_bar
    fields: [stokke_pacing_looker_dtable.campaign, stokke_pacing_looker_dtable.search_lost_is_rank_pct_static_metrics]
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
      Segment 1: stokke_pacing_looker_dtable.segment_1
      Segment 2: stokke_pacing_looker_dtable.segment_2
      Segment 3: stokke_pacing_looker_dtable.segment_3
      Campaign: stokke_pacing_looker_dtable.campaign
    row: 9
    col: 0
    width: 24
    height: 9

  # ------------------------------------------------------------ TAB: Competition
  - name: nav_competition_0
    type: text
    tab_name: Competition
    body_text: '<div style="font-family:''Google Sans'',Roboto,Arial,sans-serif;font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#3c4043;padding:4px 8px;overflow:hidden;white-space:nowrap;"><img src="https://usercentrics.com/wp-content/uploads/2020/04/Dept.svg?v=efb74c10d9daf4c6" style="height: 24px; vertical-align: middle; margin-right: 8px;" />Search Performance</div>'
    row: 0
    col: 0
    width: 4
    height: 2

  - name: nav_competition_1
    type: button
    tab_name: Competition
    rich_content_json: '{"text": "Conversion","description": "Conversion","href": "","targetTabName": "Conversion","newTab": false,"alignment": "left","size": "medium","style": "TRANSPARENT","color": "#3C4043"}'
    row: 2
    col: 0
    width: 4
    height: 1

  - name: nav_competition_2
    type: button
    tab_name: Competition
    rich_content_json: '{"text": "Traffic","description": "Traffic","href": "","targetTabName": "Traffic","newTab": false,"alignment": "left","size": "medium","style": "TRANSPARENT","color": "#3C4043"}'
    row: 3
    col: 0
    width: 4
    height: 1

  - name: nav_competition_3
    type: button
    tab_name: Competition
    rich_content_json: '{"text": "Targeting","description": "Targeting","href": "","targetTabName": "Targeting","newTab": false,"alignment": "left","size": "medium","style": "TRANSPARENT","color": "#3C4043"}'
    row: 4
    col: 0
    width: 4
    height: 1

  - name: nav_competition_4
    type: button
    tab_name: Competition
    rich_content_json: '{"text": "Creative","description": "Creative","href": "","targetTabName": "Creative","newTab": false,"alignment": "left","size": "medium","style": "TRANSPARENT","color": "#3C4043"}'
    row: 5
    col: 0
    width: 4
    height: 1

  - name: nav_competition_5
    type: button
    tab_name: Competition
    rich_content_json: '{"text": "Competition","description": "Competition","href": "","targetTabName": "Competition","newTab": false,"alignment": "left","size": "medium","style": "FILLED","color": "#1A73E8"}'
    row: 6
    col: 0
    width: 4
    height: 1

  - name: nav_competition_6
    type: button
    tab_name: Competition
    rich_content_json: '{"text": "Operations","description": "Operations","href": "/dashboards/stokke_pacing::search_operations","newTab": false,"alignment": "left","size": "medium","style": "OUTLINED","color": "#3C4043"}'
    row: 7
    col: 0
    width: 4
    height: 1

  - name: competition_title
    type: text
    tab_name: Competition
    body_text: '<div style="display:flex;justify-content:center;align-items:center;height:56px;border-radius:16px;background:#1a73e8;box-shadow:0 2px 8px rgba(26,115,232,.25);"><span style="font-family:''Google Sans'',Roboto,Arial,sans-serif;font-size:20px;font-weight:600;color:white;letter-spacing:0.3px;">Competition Dashboard</span></div>'
    row: 0
    col: 4
    width: 20
    height: 2

  - name: Segment 1
    type: filter
    tab_name: Competition
    row: 1
    col: 4
    width: 6
    height: 1

  - name: Segment 2
    type: filter
    tab_name: Competition
    row: 1
    col: 10
    width: 6
    height: 1

  - name: Segment 3
    type: filter
    tab_name: Competition
    row: 1
    col: 16
    width: 6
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
      Segment 1: stokke_pacing_looker_dtable.segment_1
      Segment 2: stokke_pacing_looker_dtable.segment_2
      Segment 3: stokke_pacing_looker_dtable.segment_3
      Campaign: stokke_pacing_looker_dtable.campaign
      Breakdown 1: stokke_pacing_looker_dtable.breakdown_1_selector
    row: 2
    col: 4
    width: 20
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
      Campaign: stokke_pacing_looker_dtable.campaign
      Breakdown 1: stokke_pacing_looker_dtable.breakdown_1_selector
    row: 9
    col: 0
    width: 24
    height: 9
