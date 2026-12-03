# =============================================================================
# Metric layer for the Search dashboards (Looker port of the Data Studio
# "Search Template" report).
#
# This is a REFINEMENT of the generated base view, so the generated file
# `views/stokke_pacing_looker_dtable.view.lkml` stays untouched.
#
# It adds:
#   * Time helpers (ISO week, week start/end) used by the WoW Overview tab.
#   * The metric layer (Impressions, Clicks, Cost, Conversions, CTR, CPC, CPA,
#     Conversion Rate, ROAS, Impression Share, Lost IS ...).
#   * Parameter-driven "Select Metric" / "Select Date Granularity" /
#     "Segment vs Segment" fields that reproduce the Data Studio dropdowns.
# =============================================================================

include: "/views/stokke_pacing_looker_dtable.view.lkml"

view: +stokke_pacing_looker_dtable {

  # ===========================================================================
  # Time helpers
  # ===========================================================================

  dimension: iso_week {
    group_label: "Date"
    label: "ISO #"
    description: "ISO week number of the year (1-53)."
    type: number
    sql: WEEKISO(${date_raw}) ;;
    value_format_name: id
  }

  dimension: iso_week_label {
    group_label: "Date"
    label: "ISO Week"
    description: "ISO week number rendered as 'Week NN'."
    type: string
    sql: 'Week ' || TO_CHAR(WEEKISO(${date_raw})) ;;
    order_by_field: iso_week
  }

  dimension: week_start_date {
    group_label: "Date"
    label: "Week Start"
    description: "Monday of the ISO week the row belongs to."
    type: date
    convert_tz: no
    datatype: date
    sql: DATE_TRUNC('week', ${date_raw}) ;;
  }

  dimension: week_end_date {
    group_label: "Date"
    label: "Week End"
    description: "Sunday of the ISO week the row belongs to."
    type: date
    convert_tz: no
    datatype: date
    sql: DATEADD('day', 6, DATE_TRUNC('week', ${date_raw})) ;;
  }

  # ===========================================================================
  # Metric layer
  # ===========================================================================

  measure: total_impressions {
    group_label: "Metrics"
    label: "Impressions"
    description: "Total impressions served."
    type: sum
    sql: ${impressions} ;;
    value_format: "[>=1000000]0.0,,\"M\";[>=1000]0.0,\"K\";#,##0"
    drill_fields: [performance_drill*]
  }

  # ===========================================================================
  # Scorecards — Dump Tables tab
  # ===========================================================================
  # The value shown is the metric over the period selected in the dashboard's
  # "Date Range" filter, and the comparison is the same metric over the
  # immediately preceding period of EQUAL LENGTH (pick 85 days -> compares
  # against the 85 days before that).
  #
  # The scorecard tiles listen to "Date Range" through `scorecard_date_range`
  # (a templated filter) instead of `date_date`. That is deliberate: a plain
  # field filter becomes a WHERE clause, which would strip the previous
  # period's rows out of the query and make the comparison impossible to
  # compute. The templated filter only injects the selected dates where the
  # liquid tags below reference them, leaving the row set intact.
  # ===========================================================================

  filter: scorecard_date_range {
    group_label: "Date"
    label: "Date Range"
    description: "Period for the scorecards. The comparison uses the preceding period of the same length."
    type: date
  }

  dimension: scorecard_period_days {
    hidden: yes
    type: number
    sql: {% if scorecard_date_range._is_filtered %}
           DATEDIFF('day', {% date_start scorecard_date_range %}, {% date_end scorecard_date_range %})
         {% else %}
           NULL
         {% endif %} ;;
  }

  dimension: in_current_period {
    hidden: yes
    type: yesno
    sql: {% if scorecard_date_range._is_filtered %}
           ${date_raw} >= {% date_start scorecard_date_range %}
           AND ${date_raw} < {% date_end scorecard_date_range %}
         {% else %}
           TRUE
         {% endif %} ;;
  }

  dimension: in_previous_period {
    hidden: yes
    type: yesno
    sql: {% if scorecard_date_range._is_filtered %}
           ${date_raw} >= DATEADD('day', -${scorecard_period_days}, {% date_start scorecard_date_range %})
           AND ${date_raw} < {% date_start scorecard_date_range %}
         {% else %}
           FALSE
         {% endif %} ;;
  }

  # --------------------------------------------------------------- Impressions

  measure: impressions_current_period {
    hidden: yes
    type: sum
    sql: ${impressions} ;;
    filters: [in_current_period: "yes"]
  }

  measure: impressions_previous_period {
    hidden: yes
    type: sum
    sql: ${impressions} ;;
    filters: [in_previous_period: "yes"]
  }

  measure: impressions_current_display {
    group_label: "Metrics"
    label: "Impressions"
    type: number
    sql: ${impressions_current_period} ;;
    value_format: "[>=1000000]0.0,,\"M\";[>=1000]0.0,\"K\";#,##0"

    link: {
      label: "1. Ver Por Channel (Pie Chart)"
      url: "/explore/stokke_pacing/stokke_pacing_looker_dtable?fields=stokke_pacing_looker_dtable.channel,stokke_pacing_looker_dtable.total_impressions&vis=%7B%22type%22%3A%22looker_pie%22%7D"
    }
    link: {
      label: "2. Ver Por Mes (Bar Chart)"
      url: "/explore/stokke_pacing/stokke_pacing_looker_dtable?fields=stokke_pacing_looker_dtable.date_month,stokke_pacing_looker_dtable.total_impressions&sorts=stokke_pacing_looker_dtable.date_month&vis=%7B%22type%22%3A%22looker_bar%22%7D"
    }
    link: {
      label: "3. Ver Tabla Completa"
      url: "/explore/stokke_pacing/stokke_pacing_looker_dtable?fields=stokke_pacing_looker_dtable.campaign,stokke_pacing_looker_dtable.total_impressions&vis=%7B%22type%22%3A%22looker_grid%22%7D"
    }
  }

  measure: impressions_pop_change {
    group_label: "Metrics"
    label: "% Δ Vs Previous Period"
    type: number
    sql: (${impressions_current_period} - ${impressions_previous_period})
         / NULLIF(${impressions_previous_period}, 0) ;;
    value_format_name: percent_1
  }

  # -------------------------------------------------------------------- Clicks

  measure: clicks_current_period {
    hidden: yes
    type: sum
    sql: ${clicks} ;;
    filters: [in_current_period: "yes"]
  }

  measure: clicks_previous_period {
    hidden: yes
    type: sum
    sql: ${clicks} ;;
    filters: [in_previous_period: "yes"]
  }

  measure: clicks_current_display {
    group_label: "Metrics"
    label: "Clicks"
    type: number
    sql: ${clicks_current_period} ;;
    value_format: "[>=1000000]0.0,,\"M\";[>=1000]0.0,\"K\";#,##0"
    drill_fields: [campaign, clicks_current_display]
  }

  measure: clicks_pop_change {
    group_label: "Metrics"
    label: "% Δ Vs Previous Period"
    type: number
    sql: (${clicks_current_period} - ${clicks_previous_period})
         / NULLIF(${clicks_previous_period}, 0) ;;
    value_format_name: percent_1
  }

  # ---------------------------------------------------------------------- Cost

  measure: cost_current_period {
    hidden: yes
    type: sum
    sql: ${cost} ;;
    filters: [in_current_period: "yes"]
  }

  measure: cost_previous_period {
    hidden: yes
    type: sum
    sql: ${cost} ;;
    filters: [in_previous_period: "yes"]
  }

  measure: cost_current_display {
    group_label: "Metrics"
    label: "Cost"
    type: number
    sql: ${cost_current_period} ;;
    value_format: "[>=1000000]$0.0,,\"M\";[>=1000]$0.0,\"K\";$#,##0"

    link: {
      label: "Ver Por Channel (Bar Chart)"
      url: "/explore/stokke_pacing/stokke_pacing_looker_dtable?fields=stokke_pacing_looker_dtable.channel,stokke_pacing_looker_dtable.total_cost&vis=%7B%22type%22%3A%22looker_bar%22%7D"
    }
  }

  measure: cost_pop_change {
    group_label: "Metrics"
    label: "% Δ Vs Previous Period"
    type: number
    sql: (${cost_current_period} - ${cost_previous_period})
         / NULLIF(${cost_previous_period}, 0) ;;
    value_format_name: percent_1
  }

  # --------------------------------------------------------------- Conversions

  measure: conversions_current_period {
    hidden: yes
    type: sum
    sql: ${total_conversions} ;;
    filters: [in_current_period: "yes"]
  }

  measure: conversions_previous_period {
    hidden: yes
    type: sum
    sql: ${total_conversions} ;;
    filters: [in_previous_period: "yes"]
  }

  measure: conversions_current_display {
    group_label: "Metrics"
    label: "Conversions"
    description: "Mixes conversion definitions across publishers – filter Conversion Type or Publisher for cross-channel comparisons."
    type: number
    sql: ${conversions_current_period} ;;
    value_format: "[>=1000000]0.0,,\"M\";[>=1000]0.0,\"K\";#,##0"

    link: {
      label: "Ver Por Mes (Line Chart)"
      url: "/explore/stokke_pacing/stokke_pacing_looker_dtable?fields=stokke_pacing_looker_dtable.date_month,stokke_pacing_looker_dtable.total_conversions_measure&sorts=stokke_pacing_looker_dtable.date_month&vis=%7B%22type%22%3A%22looker_line%22%7D"
    }
  }

  measure: conversions_pop_change {
    group_label: "Metrics"
    label: "% Δ Vs Previous Period"
    description: "Mixes conversion definitions across publishers – filter Conversion Type or Publisher for cross-channel comparisons."
    type: number
    sql: (${conversions_current_period} - ${conversions_previous_period})
         / NULLIF(${conversions_previous_period}, 0) ;;
    value_format_name: percent_1
  }

  # ----------------------------------------------------------------------- CTR
  # Ratio of sums for each period (SUM(clicks)/SUM(impressions)), never an
  # average of per-row ratios.

  measure: ctr_current_period {
    hidden: yes
    type: number
    sql: ${clicks_current_period} / NULLIF(${impressions_current_period}, 0) ;;
  }

  measure: ctr_previous_period {
    hidden: yes
    type: number
    sql: ${clicks_previous_period} / NULLIF(${impressions_previous_period}, 0) ;;
  }

  measure: ctr_current_display {
    group_label: "Metrics"
    label: "CTR"
    type: number
    sql: ${ctr_current_period} ;;
    value_format_name: percent_2
    drill_fields: [campaign, ctr_current_display]
  }

  measure: ctr_pop_change {
    group_label: "Metrics"
    label: "% Δ Vs Previous Period"
    type: number
    sql: (${ctr_current_period} - ${ctr_previous_period})
         / NULLIF(${ctr_previous_period}, 0) ;;
    value_format_name: percent_1
  }

  # ----------------------------------------------------------------------- CPA
  # The conversions component also carries the Conversion Type isolation
  # filter, so the Conversion Type dashboard filter only moves conversion
  # metrics and leaves Cost untouched.

  measure: conversions_current_period_filtered {
    hidden: yes
    type: sum
    sql: ${total_conversions} ;;
    filters: [in_current_period: "yes", conversion_type_matches_filter: "yes"]
  }

  measure: conversions_previous_period_filtered {
    hidden: yes
    type: sum
    sql: ${total_conversions} ;;
    filters: [in_previous_period: "yes", conversion_type_matches_filter: "yes"]
  }

  measure: cpa_current_period {
    hidden: yes
    type: number
    sql: ${cost_current_period} / NULLIF(${conversions_current_period_filtered}, 0) ;;
  }

  measure: cpa_previous_period {
    hidden: yes
    type: number
    sql: ${cost_previous_period} / NULLIF(${conversions_previous_period_filtered}, 0) ;;
  }

  measure: cpa_current_display {
    group_label: "Metrics"
    label: "CPA"
    type: number
    sql: ${cpa_current_period} ;;
    value_format: "[>=1000000]$0.0,,\"M\";[>=1000]$0.0,\"K\";$#,##0"

    link: {
      label: "Ver Por Channel (Bar Chart)"
      url: "/explore/stokke_pacing/stokke_pacing_looker_dtable?fields=stokke_pacing_looker_dtable.channel,stokke_pacing_looker_dtable.cpa_filtered&vis=%7B%22type%22%3A%22looker_bar%22%7D"
    }
  }

  measure: cpa_pop_change {
    group_label: "Metrics"
    label: "% Δ Vs Previous Period"
    type: number
    sql: (${cpa_current_period} - ${cpa_previous_period})
         / NULLIF(${cpa_previous_period}, 0) ;;
    value_format_name: percent_1
  }

  measure: total_clicks {
    group_label: "Metrics"
    label: "Clicks"
    description: "Total clicks."
    type: sum
    sql: ${clicks} ;;
    value_format: "[>=1000000]0.0,,\"M\";[>=1000]0.0,\"K\";#,##0"
    drill_fields: [performance_drill*]
  }

  measure: total_cost {
    group_label: "Metrics"
    label: "Cost"
    description: "Total media spend."
    type: sum
    sql: ${cost} ;;
    value_format: "[>=1000000]$0.0,,\"M\";[>=1000]$0.0,\"K\";$#,##0"
    drill_fields: [performance_drill*]
  }

  measure: total_conversions_measure {
    group_label: "Metrics"
    label: "Conversions"
    description: "Total conversions (click-through + view-through). Mixes conversion definitions across publishers – filter Conversion Type or Publisher for cross-channel comparisons."
    type: sum
    sql: ${total_conversions} ;;
    value_format: "[>=1000000]0.0,,\"M\";[>=1000]0.0,\"K\";#,##0"
    drill_fields: [performance_drill*]
  }

  measure: total_revenue {
    group_label: "Metrics"
    label: "Revenue"
    description: "Total revenue attributed to the campaigns."
    type: sum
    sql: ${revenue} ;;
    value_format: "[>=1000000]$0.0,,\"M\";[>=1000]$0.0,\"K\";$#,##0"
  }

  measure: total_conversions_filtered {
    group_label: "Metrics"
    label: "Conversions"
    description: "Total conversions, restricted to the selected Conversion Type. With no Conversion Type selected it mixes conversion definitions across publishers – filter Conversion Type or Publisher for cross-channel comparisons."
    type: sum
    sql: ${total_conversions} ;;
    filters: [conversion_type_matches_filter: "yes"]
    value_format: "[>=1000000]0.0,,\"M\";[>=1000]0.0,\"K\";#,##0"
  }

  measure: total_revenue_filtered {
    group_label: "Metrics"
    label: "Revenue"
    description: "Total revenue, restricted to the selected Conversion Type."
    type: sum
    sql: ${revenue} ;;
    filters: [conversion_type_matches_filter: "yes"]
    value_format: "[>=1000000]$0.0,,\"M\";[>=1000]$0.0,\"K\";$#,##0"
  }

  measure: total_budget {
    group_label: "Metrics"
    label: "Budget"
    description: "Total booked budget for the budget line items in scope."
    type: sum
    sql: ${budget} ;;
    value_format: "[>=1000000]$0.0,,\"M\";[>=1000]$0.0,\"K\";$#,##0"
  }

  measure: total_available_impressions {
    group_label: "Metrics"
    label: "Available Impressions"
    description: "Impressions that were available to win in the auction. Search publishers only (Google Ads, Microsoft Ads)."
    type: sum
    sql: ${available_impressions} ;;
    value_format: "[>=1000000]0.0,,\"M\";[>=1000]0.0,\"K\";#,##0"
  }

  # Impressions and clicks of the search publishers only. The impression-share
  # helpers (Available_*, Search_Impressions_Lost_to_*) exist only for Google Ads
  # and Microsoft Ads, so every share divides these, not the all-publisher totals.

  measure: total_search_lost_is_rank {
    group_label: "Metrics"
    label: "Search Lost IS (Rank)"
    description: "Search impression share lost because of Ad Rank. Search publishers only (Google Ads, Microsoft Ads)."
    type: sum
    sql: ${search_impressions_lost_to_rank} ;;
    value_format: "[>=1000000]0.0,,\"M\";[>=1000]0.0,\"K\";#,##0"
  }

  measure: total_search_lost_is_budget {
    group_label: "Metrics"
    label: "Search Lost IS (Budget)"
    description: "Search impression share lost because of budget. Search publishers only (Google Ads, Microsoft Ads)."
    type: sum
    sql: ${search_impressions_lost_to_budget} ;;
    value_format: "[>=1000000]0.0,,\"M\";[>=1000]0.0,\"K\";#,##0"
  }

  measure: total_available_impressions_static_metrics {
    group_label: "Metrics"
    label: "Available Impressions (Static Metrics)"
    description: "Available impressions (Static Metrics level only). Search publishers only (Google Ads, Microsoft Ads)."
    type: sum
    sql: ${available_impressions} ;;
    filters: [conversion_type: "Static Metrics"]
    value_format: "[>=1000000]0.0,,\"M\";[>=1000]0.0,\"K\";#,##0"
  }

  measure: total_search_lost_is_rank_avg_static_metrics {
    group_label: "Metrics"
    label: "Search Lost IS (Rank) Avg - Static Metrics"
    description: "Average search impressions lost because of Ad Rank (Static Metrics level only). Search publishers only (Google Ads, Microsoft Ads)."
    type: average
    sql: ${search_impressions_lost_to_rank} ;;
    filters: [conversion_type: "Static Metrics"]
    value_format: "[>=1000000]0.0,,\"M\";[>=1000]0.0,\"K\";#,##0"
  }

  measure: impression_share_avg_static_metrics {
    group_label: "Metrics"
    label: "Impression Share Avg (Static Metrics)"
    description: "Average impression share at row level (Static Metrics level only). Search publishers only (Google Ads, Microsoft Ads)."
    type: average
    sql: ${impression_share_row} ;;
    filters: [conversion_type: "Static Metrics"]
    value_format_name: percent_1
  }

  measure: search_lost_is_rank_pct_static_metrics {
    group_label: "Metrics"
    label: "Search Lost IS (Rank %) - Static Metrics"
    description: "Search impression share lost because of Ad Rank / Available Impressions (Static Metrics level only). Search publishers only (Google Ads, Microsoft Ads)."
    type: number
    sql: ${total_search_lost_is_rank_avg_static_metrics} / NULLIF(${total_available_impressions_static_metrics}, 0) ;;
    value_format_name: percent_1
  }

  # ===========================================================================
  # search_dashboard_v2 — "this month" / "last month" base measures for the
  # scorecard delta toggle. Same MAX(date)/DATE_TRUNC('month', ...) pattern
  # already proven in the Dump Tables scorecards (impressions_this_month,
  # cost_this_month, etc. above) — reused verbatim, not reinvented.
  # cost_this_month/last_month, clicks_this_month/last_month,
  # impressions_this_month/last_month and conversions_this_month/last_month
  # already exist above and are reused as-is; only the missing base pairs are
  # added here.
  # ===========================================================================

  measure: conversion_type_count {
    group_label: "Metrics"
    label: "Conv. Type"
    description: "Number of distinct conversion types present in the selection."
    type: count_distinct
    sql: ${conversion_type} ;;
    value_format: "[>=1000000]0.0,,\"M\";[>=1000]0.0,\"K\";#,##0"
  }

  # --- Calculated metrics ----------------------------------------------------

  measure: ctr {
    group_label: "Metrics"
    label: "CTR"
    description: "Clicks / Impressions."
    type: number
    sql: ${total_clicks} / NULLIF(${total_impressions}, 0) ;;
    value_format_name: percent_2
  }

  measure: cpc {
    group_label: "Metrics"
    label: "CPC"
    description: "Cost / Clicks."
    type: number
    sql: ${total_cost} / NULLIF(${total_clicks}, 0) ;;
    value_format: "[>=1000000]$0.0,,\"M\";[>=1000]$0.0,\"K\";$#,##0"
  }

  measure: cpm {
    group_label: "Metrics"
    label: "CPM"
    description: "Cost per thousand impressions."
    type: number
    sql: 1000 * ${total_cost} / NULLIF(${total_impressions}, 0) ;;
    value_format: "[>=1000000]$0.0,,\"M\";[>=1000]$0.0,\"K\";$#,##0"
  }

  measure: cpa {
    group_label: "Metrics"
    label: "CPA"
    description: "Cost / Conversions."
    type: number
    sql: ${total_cost} / NULLIF(${total_conversions_measure}, 0) ;;
    value_format: "[>=1000000]$0.0,,\"M\";[>=1000]$0.0,\"K\";$#,##0"
  }

  measure: conversion_rate {
    group_label: "Metrics"
    label: "Conversion Rate"
    description: "Conversions / Clicks."
    type: number
    sql: ${total_conversions_measure} / NULLIF(${total_clicks}, 0) ;;
    value_format_name: percent_2
  }

  measure: roas {
    group_label: "Metrics"
    label: "ROAS"
    description: "Revenue / Cost."
    type: number
    sql: ${total_revenue} / NULLIF(${total_cost}, 0) ;;
    value_format_name: decimal_2
  }

  measure: cpa_filtered {
    group_label: "Metrics"
    label: "CPA"
    description: "Cost / Conversions, restricted to the selected Conversion Type."
    type: number
    sql: ${total_cost} / NULLIF(${total_conversions_filtered}, 0) ;;
    value_format: "[>=1000000]$0.0,,\"M\";[>=1000]$0.0,\"K\";$#,##0"
  }

  measure: conversion_rate_filtered {
    group_label: "Metrics"
    label: "Conversion Rate"
    description: "Conversions / Clicks, restricted to the selected Conversion Type."
    type: number
    sql: ${total_conversions_filtered} / NULLIF(${total_clicks}, 0) ;;
    value_format_name: percent_2
  }

  measure: roas_filtered {
    group_label: "Metrics"
    label: "ROAS"
    description: "Revenue / Cost, restricted to the selected Conversion Type."
    type: number
    sql: ${total_revenue_filtered} / NULLIF(${total_cost}, 0) ;;
    value_format_name: decimal_2
  }

  measure: impression_share {
    group_label: "Metrics"
    label: "Impression Share"
    description: "Impressions / Available Impressions. Search publishers only (Google Ads, Microsoft Ads). The numerator counts every publisher's impressions, so filter Media Channel = Paid Search (or Publisher) whenever social or programmatic rows are in scope."
    type: number
    sql: ${total_impressions} / NULLIF(${total_available_impressions}, 0) ;;
    value_format_name: percent_1
  }

  measure: budget_utilization {
    group_label: "Metrics"
    label: "Budget Utilization"
    description: "Cost / Budget."
    type: number
    sql: ${total_cost} / NULLIF(${total_budget}, 0) ;;
    value_format_name: percent_1
  }

  set: performance_drill {
    fields: [
      date_date,
      account,
      campaign,
      ad_group,
      keyword,
      total_impressions,
      total_clicks,
      total_cost,
      total_conversions_measure,
      ctr,
      cpc,
      conversion_rate
    ]
  }

  # ===========================================================================
  # "Select Date Granularity" dropdown
  # ===========================================================================

  parameter: date_granularity {
    group_label: "Dashboard Controls"
    label: "Select Date Granularity"
    description: "Drives the X axis of the trended charts."
    type: string
    default_value: "day"
    allowed_value: { label: "Day"     value: "day" }
    allowed_value: { label: "Week"    value: "week" }
    allowed_value: { label: "Month"   value: "month" }
    allowed_value: { label: "Quarter" value: "quarter" }
    allowed_value: { label: "Year"    value: "year" }
  }

  dimension: dynamic_date {
    group_label: "Dashboard Controls"
    label: "Date"
    label_from_parameter: date_granularity
    description: "Date bucketed at the granularity chosen in 'Select Date Granularity'."
    type: string
    sql:
      {% if date_granularity._parameter_value == "'day'" %}
        ${date_date}
      {% elsif date_granularity._parameter_value == "'week'" %}
        ${date_week}
      {% elsif date_granularity._parameter_value == "'month'" %}
        ${date_month}
      {% elsif date_granularity._parameter_value == "'quarter'" %}
        ${date_quarter}
      {% else %}
        TO_CHAR(${date_year})
      {% endif %} ;;
  }

  # ===========================================================================
  # "Segment 1 vs Segment 2" dimension pickers
  # ===========================================================================

  parameter: breakdown_1_selector {
    group_label: "Dashboard Controls"
    label: "Breakdown 1"
    description: "Dimension used for the rows of the 'vs' charts."
    type: string
    default_value: "brandNonBrand"
    allowed_value: { label: "Segment 1"        value: "segment1" }
    allowed_value: { label: "Segment 2"        value: "segment2" }
    allowed_value: { label: "Segment 3"        value: "segment3" }
    allowed_value: { label: "Brand / Non-Brand" value: "brandNonBrand" }
    allowed_value: { label: "Account"          value: "account" }
    allowed_value: { label: "Campaign"         value: "campaign" }
    allowed_value: { label: "Ad Group"         value: "adGroup" }
    allowed_value: { label: "Keyword"          value: "keyword" }
    allowed_value: { label: "Search Term"      value: "searchTerm" }
    allowed_value: { label: "Channel"          value: "channel" }
    allowed_value: { label: "Device"           value: "device" }
    allowed_value: { label: "Conversion Type"  value: "conversionType" }
    allowed_value: { label: "Budget Line Item" value: "budgetLineItem" }
    allowed_value: { label: "Match Type"       value: "matchType" }
  }

  parameter: breakdown_2_selector {
    group_label: "Dashboard Controls"
    label: "Breakdown 2"
    description: "Dimension used for the series of the 'vs' charts."
    type: string
    default_value: "campaign"
    allowed_value: { label: "Segment 1"        value: "segment1" }
    allowed_value: { label: "Segment 2"        value: "segment2" }
    allowed_value: { label: "Segment 3"        value: "segment3" }
    allowed_value: { label: "Brand / Non-Brand" value: "brandNonBrand" }
    allowed_value: { label: "Account"          value: "account" }
    allowed_value: { label: "Campaign"         value: "campaign" }
    allowed_value: { label: "Ad Group"         value: "adGroup" }
    allowed_value: { label: "Keyword"          value: "keyword" }
    allowed_value: { label: "Search Term"      value: "searchTerm" }
    allowed_value: { label: "Channel"          value: "channel" }
    allowed_value: { label: "Device"           value: "device" }
    allowed_value: { label: "Conversion Type"  value: "conversionType" }
    allowed_value: { label: "Budget Line Item" value: "budgetLineItem" }
    allowed_value: { label: "Match Type"       value: "matchType" }
  }

  parameter: breakdown_dimension_overtime_selector {
    group_label: "Dashboard Controls"
    label: "Breakdown Dimension"
    description: "Dimension for 'Breakdown Over Time' chart (independent from Breakdown 1)."
    type: string
    default_value: "brandNonBrand"
    allowed_value: { label: "Segment 1"        value: "segment1" }
    allowed_value: { label: "Segment 2"        value: "segment2" }
    allowed_value: { label: "Segment 3"        value: "segment3" }
    allowed_value: { label: "Brand / Non-Brand" value: "brandNonBrand" }
    allowed_value: { label: "Account"          value: "account" }
    allowed_value: { label: "Campaign"         value: "campaign" }
    allowed_value: { label: "Ad Group"         value: "adGroup" }
    allowed_value: { label: "Keyword"          value: "keyword" }
    allowed_value: { label: "Search Term"      value: "searchTerm" }
    allowed_value: { label: "Channel"          value: "channel" }
    allowed_value: { label: "Device"           value: "device" }
    allowed_value: { label: "Conversion Type"  value: "conversionType" }
    allowed_value: { label: "Budget Line Item" value: "budgetLineItem" }
    allowed_value: { label: "Match Type"       value: "matchType" }
  }

  parameter: traffic_by_campaign_dimension_selector {
    group_label: "Dashboard Controls"
    label: "Campaign Dimension"
    description: "Dimension for 'Clicks by campaign' chart grouping (independent from Traffic Breakdown 1)."
    type: string
    default_value: "campaign"
    allowed_value: { label: "Segment 1"        value: "segment1" }
    allowed_value: { label: "Segment 2"        value: "segment2" }
    allowed_value: { label: "Segment 3"        value: "segment3" }
    allowed_value: { label: "Brand / Non-Brand" value: "brandNonBrand" }
    allowed_value: { label: "Account"          value: "account" }
    allowed_value: { label: "Campaign"         value: "campaign" }
    allowed_value: { label: "Ad Group"         value: "adGroup" }
    allowed_value: { label: "Keyword"          value: "keyword" }
    allowed_value: { label: "Search Term"      value: "searchTerm" }
    allowed_value: { label: "Channel"          value: "channel" }
    allowed_value: { label: "Device"           value: "device" }
    allowed_value: { label: "Conversion Type"  value: "conversionType" }
    allowed_value: { label: "Budget Line Item" value: "budgetLineItem" }
    allowed_value: { label: "Match Type"       value: "matchType" }
  }

  parameter: traffic_trend_breakdown_1_selector {
    group_label: "Dashboard Controls"
    label: "Trend Breakdown 1"
    description: "Breakdown 1 for 'Clicks & CTR over time' chart (independent from Traffic Breakdown 1)."
    type: string
    default_value: "brandNonBrand"
    allowed_value: { label: "Segment 1"        value: "segment1" }
    allowed_value: { label: "Segment 2"        value: "segment2" }
    allowed_value: { label: "Segment 3"        value: "segment3" }
    allowed_value: { label: "Brand / Non-Brand" value: "brandNonBrand" }
    allowed_value: { label: "Account"          value: "account" }
    allowed_value: { label: "Campaign"         value: "campaign" }
    allowed_value: { label: "Ad Group"         value: "adGroup" }
    allowed_value: { label: "Keyword"          value: "keyword" }
    allowed_value: { label: "Search Term"      value: "searchTerm" }
    allowed_value: { label: "Channel"          value: "channel" }
    allowed_value: { label: "Device"           value: "device" }
    allowed_value: { label: "Conversion Type"  value: "conversionType" }
    allowed_value: { label: "Budget Line Item" value: "budgetLineItem" }
    allowed_value: { label: "Match Type"       value: "matchType" }
  }

  parameter: traffic_trend_breakdown_2_selector {
    group_label: "Dashboard Controls"
    label: "Trend Breakdown 2"
    description: "Breakdown 2 for 'Clicks & CTR over time' chart (independent from Traffic Breakdown 2)."
    type: string
    default_value: "campaign"
    allowed_value: { label: "Segment 1"        value: "segment1" }
    allowed_value: { label: "Segment 2"        value: "segment2" }
    allowed_value: { label: "Segment 3"        value: "segment3" }
    allowed_value: { label: "Brand / Non-Brand" value: "brandNonBrand" }
    allowed_value: { label: "Account"          value: "account" }
    allowed_value: { label: "Campaign"         value: "campaign" }
    allowed_value: { label: "Ad Group"         value: "adGroup" }
    allowed_value: { label: "Keyword"          value: "keyword" }
    allowed_value: { label: "Search Term"      value: "searchTerm" }
    allowed_value: { label: "Channel"          value: "channel" }
    allowed_value: { label: "Device"           value: "device" }
    allowed_value: { label: "Conversion Type"  value: "conversionType" }
    allowed_value: { label: "Budget Line Item" value: "budgetLineItem" }
    allowed_value: { label: "Match Type"       value: "matchType" }
  }

  parameter: traffic_trend_metric_2_selector {
    group_label: "Dashboard Controls"
    label: "Trend 2Nd Metric"
    description: "2nd metric for 'Clicks & CTR over time' chart (selectable, Clicks is fixed)."
    type: string
    default_value: "ctr"
    allowed_value: { label: "Impressions"      value: "impressions" }
    allowed_value: { label: "Cost"             value: "cost" }
    allowed_value: { label: "Conversions"      value: "conversions" }
    allowed_value: { label: "Revenue"          value: "revenue" }
    allowed_value: { label: "CTR"              value: "ctr" }
    allowed_value: { label: "CPC"              value: "cpc" }
    allowed_value: { label: "CPM"              value: "cpm" }
    allowed_value: { label: "CPA"              value: "cpa" }
    allowed_value: { label: "Conversion Rate"  value: "convRate" }
    allowed_value: { label: "ROAS"             value: "roas" }
  }

  parameter: traffic_breakdown_1_selector {
    group_label: "Dashboard Controls"
    label: "Rows Dimension"
    description: "Dimension used for the rows of the 'Clicks — Breakdown 1 vs Breakdown 2' chart (independent from the generic Breakdown 1)."
    type: string
    default_value: "brandNonBrand"
    allowed_value: { label: "Segment 1"        value: "segment1" }
    allowed_value: { label: "Segment 2"        value: "segment2" }
    allowed_value: { label: "Segment 3"        value: "segment3" }
    allowed_value: { label: "Brand / Non-Brand" value: "brandNonBrand" }
    allowed_value: { label: "Account"          value: "account" }
    allowed_value: { label: "Campaign"         value: "campaign" }
    allowed_value: { label: "Ad Group"         value: "adGroup" }
    allowed_value: { label: "Keyword"          value: "keyword" }
    allowed_value: { label: "Search Term"      value: "searchTerm" }
    allowed_value: { label: "Channel"          value: "channel" }
    allowed_value: { label: "Device"           value: "device" }
    allowed_value: { label: "Conversion Type"  value: "conversionType" }
    allowed_value: { label: "Budget Line Item" value: "budgetLineItem" }
    allowed_value: { label: "Match Type"       value: "matchType" }
  }

  parameter: traffic_breakdown_2_selector {
    group_label: "Dashboard Controls"
    label: "Color Dimension"
    description: "Dimension used for the series of the 'Clicks — Breakdown 1 vs Breakdown 2' chart (independent from the generic Breakdown 2)."
    type: string
    default_value: "campaign"
    allowed_value: { label: "Segment 1"        value: "segment1" }
    allowed_value: { label: "Segment 2"        value: "segment2" }
    allowed_value: { label: "Segment 3"        value: "segment3" }
    allowed_value: { label: "Brand / Non-Brand" value: "brandNonBrand" }
    allowed_value: { label: "Account"          value: "account" }
    allowed_value: { label: "Campaign"         value: "campaign" }
    allowed_value: { label: "Ad Group"         value: "adGroup" }
    allowed_value: { label: "Keyword"          value: "keyword" }
    allowed_value: { label: "Search Term"      value: "searchTerm" }
    allowed_value: { label: "Channel"          value: "channel" }
    allowed_value: { label: "Device"           value: "device" }
    allowed_value: { label: "Conversion Type"  value: "conversionType" }
    allowed_value: { label: "Budget Line Item" value: "budgetLineItem" }
    allowed_value: { label: "Match Type"       value: "matchType" }
  }

  dimension: breakdown_1 {
    group_label: "Dashboard Controls"
    label: "Breakdown 1"
    label_from_parameter: breakdown_1_selector
    description: "Dimension selected in the 'Breakdown 1' dropdown."
    type: string
    sql:
      {% if breakdown_1_selector._parameter_value == "'segment1'" %} ${segment_1}
      {% elsif breakdown_1_selector._parameter_value == "'segment2'" %} ${segment_2}
      {% elsif breakdown_1_selector._parameter_value == "'segment3'" %} ${segment_3}
      {% elsif breakdown_1_selector._parameter_value == "'account'" %} ${account}
      {% elsif breakdown_1_selector._parameter_value == "'campaign'" %} ${campaign}
      {% elsif breakdown_1_selector._parameter_value == "'adGroup'" %} ${ad_group}
      {% elsif breakdown_1_selector._parameter_value == "'keyword'" %} ${keyword}
      {% elsif breakdown_1_selector._parameter_value == "'searchTerm'" %} ${search_term}
      {% elsif breakdown_1_selector._parameter_value == "'channel'" %} ${channel}
      {% elsif breakdown_1_selector._parameter_value == "'device'" %} ${device}
      {% elsif breakdown_1_selector._parameter_value == "'conversionType'" %} ${conversion_type}
      {% elsif breakdown_1_selector._parameter_value == "'budgetLineItem'" %} ${budget_line_item}
      {% elsif breakdown_1_selector._parameter_value == "'matchType'" %} ${keyword_match_type}
      {% else %} ${brand_non_brand}
      {% endif %} ;;
  }

  # ===========================================================================
  # Dump Tables — Dimension / Metric selectors
  # ===========================================================================

  parameter: dump_dimension_selector {
    group_label: "Dashboard Controls"
    label: "Dimension"
    description: "Dimension used to group the 'Campaign dump' table (independent from Breakdown 1)."
    type: string
    default_value: "campaign"
    allowed_value: { label: "Segment 1"        value: "segment1" }
    allowed_value: { label: "Segment 2"        value: "segment2" }
    allowed_value: { label: "Segment 3"        value: "segment3" }
    allowed_value: { label: "Brand / Non-Brand" value: "brandNonBrand" }
    allowed_value: { label: "Account"          value: "account" }
    allowed_value: { label: "Campaign"         value: "campaign" }
    allowed_value: { label: "Ad Group"         value: "adGroup" }
    allowed_value: { label: "Keyword"          value: "keyword" }
    allowed_value: { label: "Search Term"      value: "searchTerm" }
    allowed_value: { label: "Channel"          value: "channel" }
    allowed_value: { label: "Device"           value: "device" }
    allowed_value: { label: "Conversion Type"  value: "conversionType" }
    allowed_value: { label: "Budget Line Item" value: "budgetLineItem" }
    allowed_value: { label: "Match Type"       value: "matchType" }
  }

  dimension: dump_selected_dimension {
    group_label: "Dashboard Controls"
    label: "Dimension"
    label_from_parameter: dump_dimension_selector
    description: "Dimension selected in the 'Dimension' dropdown for 'Campaign dump'."
    type: string
    sql:
      {% if dump_dimension_selector._parameter_value == "'segment1'" %} ${segment_1}
      {% elsif dump_dimension_selector._parameter_value == "'segment2'" %} ${segment_2}
      {% elsif dump_dimension_selector._parameter_value == "'segment3'" %} ${segment_3}
      {% elsif dump_dimension_selector._parameter_value == "'account'" %} ${account}
      {% elsif dump_dimension_selector._parameter_value == "'campaign'" %} ${campaign}
      {% elsif dump_dimension_selector._parameter_value == "'adGroup'" %} ${ad_group}
      {% elsif dump_dimension_selector._parameter_value == "'keyword'" %} ${keyword}
      {% elsif dump_dimension_selector._parameter_value == "'searchTerm'" %} ${search_term}
      {% elsif dump_dimension_selector._parameter_value == "'channel'" %} ${channel}
      {% elsif dump_dimension_selector._parameter_value == "'device'" %} ${device}
      {% elsif dump_dimension_selector._parameter_value == "'conversionType'" %} ${conversion_type}
      {% elsif dump_dimension_selector._parameter_value == "'budgetLineItem'" %} ${budget_line_item}
      {% elsif dump_dimension_selector._parameter_value == "'matchType'" %} ${keyword_match_type}
      {% else %} ${brand_non_brand}
      {% endif %} ;;
  }

  dimension: breakdown_2 {
    group_label: "Dashboard Controls"
    label: "Breakdown 2"
    label_from_parameter: breakdown_2_selector
    description: "Dimension selected in the 'Breakdown 2' dropdown."
    type: string
    sql:
      {% if breakdown_2_selector._parameter_value == "'segment1'" %} ${segment_1}
      {% elsif breakdown_2_selector._parameter_value == "'segment2'" %} ${segment_2}
      {% elsif breakdown_2_selector._parameter_value == "'segment3'" %} ${segment_3}
      {% elsif breakdown_2_selector._parameter_value == "'brandNonBrand'" %} ${brand_non_brand}
      {% elsif breakdown_2_selector._parameter_value == "'account'" %} ${account}
      {% elsif breakdown_2_selector._parameter_value == "'adGroup'" %} ${ad_group}
      {% elsif breakdown_2_selector._parameter_value == "'keyword'" %} ${keyword}
      {% elsif breakdown_2_selector._parameter_value == "'searchTerm'" %} ${search_term}
      {% elsif breakdown_2_selector._parameter_value == "'channel'" %} ${channel}
      {% elsif breakdown_2_selector._parameter_value == "'device'" %} ${device}
      {% elsif breakdown_2_selector._parameter_value == "'conversionType'" %} ${conversion_type}
      {% elsif breakdown_2_selector._parameter_value == "'budgetLineItem'" %} ${budget_line_item}
      {% elsif breakdown_2_selector._parameter_value == "'matchType'" %} ${keyword_match_type}
      {% else %} ${campaign}
      {% endif %} ;;
  }

  dimension: traffic_by_campaign_dimension {
    group_label: "Dashboard Controls"
    label: "Campaign Dimension"
    label_from_parameter: traffic_by_campaign_dimension_selector
    description: "Dimension selected for 'Clicks by campaign' chart (independent from Traffic Breakdown 1)."
    type: string
    sql:
      {% if traffic_by_campaign_dimension_selector._parameter_value == "'segment1'" %} ${segment_1}
      {% elsif traffic_by_campaign_dimension_selector._parameter_value == "'segment2'" %} ${segment_2}
      {% elsif traffic_by_campaign_dimension_selector._parameter_value == "'segment3'" %} ${segment_3}
      {% elsif traffic_by_campaign_dimension_selector._parameter_value == "'brandNonBrand'" %} ${brand_non_brand}
      {% elsif traffic_by_campaign_dimension_selector._parameter_value == "'account'" %} ${account}
      {% elsif traffic_by_campaign_dimension_selector._parameter_value == "'campaign'" %} ${campaign}
      {% elsif traffic_by_campaign_dimension_selector._parameter_value == "'adGroup'" %} ${ad_group}
      {% elsif traffic_by_campaign_dimension_selector._parameter_value == "'keyword'" %} ${keyword}
      {% elsif traffic_by_campaign_dimension_selector._parameter_value == "'searchTerm'" %} ${search_term}
      {% elsif traffic_by_campaign_dimension_selector._parameter_value == "'channel'" %} ${channel}
      {% elsif traffic_by_campaign_dimension_selector._parameter_value == "'device'" %} ${device}
      {% elsif traffic_by_campaign_dimension_selector._parameter_value == "'conversionType'" %} ${conversion_type}
      {% elsif traffic_by_campaign_dimension_selector._parameter_value == "'budgetLineItem'" %} ${budget_line_item}
      {% elsif traffic_by_campaign_dimension_selector._parameter_value == "'matchType'" %} ${keyword_match_type}
      {% else %} ${campaign}
      {% endif %} ;;
  }

  dimension: traffic_breakdown_1 {
    group_label: "Dashboard Controls"
    label: "Rows Dimension"
    label_from_parameter: traffic_breakdown_1_selector
    description: "Dimension selected in the 'Rows Dimension' dropdown for 'Clicks — Breakdown 1 vs Breakdown 2'."
    type: string
    sql:
      {% if traffic_breakdown_1_selector._parameter_value == "'segment1'" %} ${segment_1}
      {% elsif traffic_breakdown_1_selector._parameter_value == "'segment2'" %} ${segment_2}
      {% elsif traffic_breakdown_1_selector._parameter_value == "'segment3'" %} ${segment_3}
      {% elsif traffic_breakdown_1_selector._parameter_value == "'account'" %} ${account}
      {% elsif traffic_breakdown_1_selector._parameter_value == "'campaign'" %} ${campaign}
      {% elsif traffic_breakdown_1_selector._parameter_value == "'adGroup'" %} ${ad_group}
      {% elsif traffic_breakdown_1_selector._parameter_value == "'keyword'" %} ${keyword}
      {% elsif traffic_breakdown_1_selector._parameter_value == "'searchTerm'" %} ${search_term}
      {% elsif traffic_breakdown_1_selector._parameter_value == "'channel'" %} ${channel}
      {% elsif traffic_breakdown_1_selector._parameter_value == "'device'" %} ${device}
      {% elsif traffic_breakdown_1_selector._parameter_value == "'conversionType'" %} ${conversion_type}
      {% elsif traffic_breakdown_1_selector._parameter_value == "'budgetLineItem'" %} ${budget_line_item}
      {% elsif traffic_breakdown_1_selector._parameter_value == "'matchType'" %} ${keyword_match_type}
      {% else %} ${brand_non_brand}
      {% endif %} ;;
  }

  dimension: traffic_breakdown_2 {
    group_label: "Dashboard Controls"
    label: "Color Dimension"
    label_from_parameter: traffic_breakdown_2_selector
    description: "Dimension selected in the 'Color Dimension' dropdown for 'Clicks — Breakdown 1 vs Breakdown 2'."
    type: string
    sql:
      {% if traffic_breakdown_2_selector._parameter_value == "'segment1'" %} ${segment_1}
      {% elsif traffic_breakdown_2_selector._parameter_value == "'segment2'" %} ${segment_2}
      {% elsif traffic_breakdown_2_selector._parameter_value == "'segment3'" %} ${segment_3}
      {% elsif traffic_breakdown_2_selector._parameter_value == "'brandNonBrand'" %} ${brand_non_brand}
      {% elsif traffic_breakdown_2_selector._parameter_value == "'account'" %} ${account}
      {% elsif traffic_breakdown_2_selector._parameter_value == "'adGroup'" %} ${ad_group}
      {% elsif traffic_breakdown_2_selector._parameter_value == "'keyword'" %} ${keyword}
      {% elsif traffic_breakdown_2_selector._parameter_value == "'searchTerm'" %} ${search_term}
      {% elsif traffic_breakdown_2_selector._parameter_value == "'channel'" %} ${channel}
      {% elsif traffic_breakdown_2_selector._parameter_value == "'device'" %} ${device}
      {% elsif traffic_breakdown_2_selector._parameter_value == "'conversionType'" %} ${conversion_type}
      {% elsif traffic_breakdown_2_selector._parameter_value == "'budgetLineItem'" %} ${budget_line_item}
      {% elsif traffic_breakdown_2_selector._parameter_value == "'matchType'" %} ${keyword_match_type}
      {% else %} ${campaign}
      {% endif %} ;;
  }

  # ===========================================================================
  # "Select 1st / 2nd Metric" dropdowns
  # ===========================================================================

  parameter: metric_1_selector {
    group_label: "Dashboard Controls"
    label: "Select 1St Metric"
    description: "Metric plotted on the primary (left) axis."
    type: string
    default_value: "impressions"
    allowed_value: { label: "Impressions"            value: "impressions" }
    allowed_value: { label: "Clicks"                 value: "clicks" }
    allowed_value: { label: "Cost"                   value: "cost" }
    allowed_value: { label: "Conversions"            value: "conversions" }
    allowed_value: { label: "Revenue"                value: "revenue" }
    allowed_value: { label: "CTR"                    value: "ctr" }
    allowed_value: { label: "CPC"                    value: "cpc" }
    allowed_value: { label: "CPM"                    value: "cpm" }
    allowed_value: { label: "CPA"                    value: "cpa" }
    allowed_value: { label: "Conversion Rate"        value: "convRate" }
    allowed_value: { label: "ROAS"                   value: "roas" }
    allowed_value: { label: "Impression Share"       value: "impressionShare" }
    allowed_value: { label: "Search Lost IS (Rank)"  value: "lostIsRank" }
    allowed_value: { label: "Search Lost IS (Budget)" value: "lostIsBudget" }
  }

  parameter: metric_2_selector {
    group_label: "Dashboard Controls"
    label: "Select 2Nd Metric"
    description: "Metric plotted on the secondary (right) axis."
    type: string
    default_value: "ctr"
    allowed_value: { label: "Impressions"            value: "impressions" }
    allowed_value: { label: "Clicks"                 value: "clicks" }
    allowed_value: { label: "Cost"                   value: "cost" }
    allowed_value: { label: "Conversions"            value: "conversions" }
    allowed_value: { label: "Revenue"                value: "revenue" }
    allowed_value: { label: "CTR"                    value: "ctr" }
    allowed_value: { label: "CPC"                    value: "cpc" }
    allowed_value: { label: "CPM"                    value: "cpm" }
    allowed_value: { label: "CPA"                    value: "cpa" }
    allowed_value: { label: "Conversion Rate"        value: "convRate" }
    allowed_value: { label: "ROAS"                   value: "roas" }
    allowed_value: { label: "Impression Share"       value: "impressionShare" }
    allowed_value: { label: "Search Lost IS (Rank)"  value: "lostIsRank" }
    allowed_value: { label: "Search Lost IS (Budget)" value: "lostIsBudget" }
  }

  measure: metric_1 {
    group_label: "Dashboard Controls"
    label: "Select Metric"
    label_from_parameter: metric_1_selector
    description: "Metric selected in the 'Select 1st Metric' dropdown."
    type: number
    sql:
      {% if metric_1_selector._parameter_value == "'clicks'" %} ${total_clicks}
      {% elsif metric_1_selector._parameter_value == "'cost'" %} ${total_cost}
      {% elsif metric_1_selector._parameter_value == "'conversions'" %} ${total_conversions_measure}
      {% elsif metric_1_selector._parameter_value == "'revenue'" %} ${total_revenue}
      {% elsif metric_1_selector._parameter_value == "'ctr'" %} ${ctr}
      {% elsif metric_1_selector._parameter_value == "'cpc'" %} ${cpc}
      {% elsif metric_1_selector._parameter_value == "'cpm'" %} ${cpm}
      {% elsif metric_1_selector._parameter_value == "'cpa'" %} ${cpa}
      {% elsif metric_1_selector._parameter_value == "'convRate'" %} ${conversion_rate}
      {% elsif metric_1_selector._parameter_value == "'roas'" %} ${roas}
      {% elsif metric_1_selector._parameter_value == "'impressionShare'" %} ${impression_share}
      {% elsif metric_1_selector._parameter_value == "'lostIsRank'" %} ${total_search_lost_is_rank}
      {% elsif metric_1_selector._parameter_value == "'lostIsBudget'" %} ${total_search_lost_is_budget}
      {% else %} ${total_impressions}
      {% endif %} ;;
    html:
      {% if metric_1_selector._parameter_value == "'ctr'"
         or metric_1_selector._parameter_value == "'convRate'"
         or metric_1_selector._parameter_value == "'impressionShare'" %}
        {{ value | times: 100 | round: 2 }}%
      {% elsif metric_1_selector._parameter_value == "'cost'"
         or metric_1_selector._parameter_value == "'revenue'"
         or metric_1_selector._parameter_value == "'cpc'"
         or metric_1_selector._parameter_value == "'cpm'"
         or metric_1_selector._parameter_value == "'cpa'" %}
        &#36;{{ value | round: 2 }}
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  measure: metric_2 {
    group_label: "Dashboard Controls"
    label: "Select 2Nd Metric"
    label_from_parameter: metric_2_selector
    description: "Metric selected in the 'Select 2nd Metric' dropdown."
    type: number
    sql:
      {% if metric_2_selector._parameter_value == "'impressions'" %} ${total_impressions}
      {% elsif metric_2_selector._parameter_value == "'clicks'" %} ${total_clicks}
      {% elsif metric_2_selector._parameter_value == "'cost'" %} ${total_cost}
      {% elsif metric_2_selector._parameter_value == "'conversions'" %} ${total_conversions_measure}
      {% elsif metric_2_selector._parameter_value == "'revenue'" %} ${total_revenue}
      {% elsif metric_2_selector._parameter_value == "'cpc'" %} ${cpc}
      {% elsif metric_2_selector._parameter_value == "'cpm'" %} ${cpm}
      {% elsif metric_2_selector._parameter_value == "'cpa'" %} ${cpa}
      {% elsif metric_2_selector._parameter_value == "'convRate'" %} ${conversion_rate}
      {% elsif metric_2_selector._parameter_value == "'roas'" %} ${roas}
      {% elsif metric_2_selector._parameter_value == "'impressionShare'" %} ${impression_share}
      {% elsif metric_2_selector._parameter_value == "'lostIsRank'" %} ${total_search_lost_is_rank}
      {% elsif metric_2_selector._parameter_value == "'lostIsBudget'" %} ${total_search_lost_is_budget}
      {% else %} ${ctr}
      {% endif %} ;;
    html:
      {% if metric_2_selector._parameter_value == "'ctr'"
         or metric_2_selector._parameter_value == "'convRate'"
         or metric_2_selector._parameter_value == "'impressionShare'" %}
        {{ value | times: 100 | round: 2 }}%
      {% elsif metric_2_selector._parameter_value == "'cost'"
         or metric_2_selector._parameter_value == "'revenue'"
         or metric_2_selector._parameter_value == "'cpc'"
         or metric_2_selector._parameter_value == "'cpm'"
         or metric_2_selector._parameter_value == "'cpa'" %}
        &#36;{{ value | round: 2 }}
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  # ===========================================================================
  # "Select 1st Metric" dropdown — independent copy for the Conversion tab's
  # "Breakdown 1 vs Breakdown 2" chart.
  # ===========================================================================

  parameter: metric_selector_conv_s2 {
    group_label: "Dashboard Controls"
    label: "Select 1St Metric"
    description: "Metric plotted on the primary (left) axis."
    type: string
    default_value: "impressions"
    allowed_value: { label: "Impressions"            value: "impressions" }
    allowed_value: { label: "Clicks"                 value: "clicks" }
    allowed_value: { label: "Cost"                   value: "cost" }
    allowed_value: { label: "Conversions"            value: "conversions" }
    allowed_value: { label: "Revenue"                value: "revenue" }
    allowed_value: { label: "CTR"                    value: "ctr" }
    allowed_value: { label: "CPC"                    value: "cpc" }
    allowed_value: { label: "CPM"                    value: "cpm" }
    allowed_value: { label: "CPA"                    value: "cpa" }
    allowed_value: { label: "Conversion Rate"        value: "convRate" }
    allowed_value: { label: "ROAS"                   value: "roas" }
    allowed_value: { label: "Impression Share"       value: "impressionShare" }
    allowed_value: { label: "Search Lost IS (Rank)"  value: "lostIsRank" }
    allowed_value: { label: "Search Lost IS (Budget)" value: "lostIsBudget" }
  }

  measure: metric_conv_s2 {
    group_label: "Dashboard Controls"
    label: "Select Metric"
    label_from_parameter: metric_selector_conv_s2
    description: "Metric selected in the 'Select 1st Metric' dropdown."
    type: number
    sql:
      {% if metric_selector_conv_s2._parameter_value == "'clicks'" %} ${total_clicks}
      {% elsif metric_selector_conv_s2._parameter_value == "'cost'" %} ${total_cost}
      {% elsif metric_selector_conv_s2._parameter_value == "'conversions'" %} ${total_conversions_measure}
      {% elsif metric_selector_conv_s2._parameter_value == "'revenue'" %} ${total_revenue}
      {% elsif metric_selector_conv_s2._parameter_value == "'ctr'" %} ${ctr}
      {% elsif metric_selector_conv_s2._parameter_value == "'cpc'" %} ${cpc}
      {% elsif metric_selector_conv_s2._parameter_value == "'cpm'" %} ${cpm}
      {% elsif metric_selector_conv_s2._parameter_value == "'cpa'" %} ${cpa}
      {% elsif metric_selector_conv_s2._parameter_value == "'convRate'" %} ${conversion_rate}
      {% elsif metric_selector_conv_s2._parameter_value == "'roas'" %} ${roas}
      {% elsif metric_selector_conv_s2._parameter_value == "'impressionShare'" %} ${impression_share}
      {% elsif metric_selector_conv_s2._parameter_value == "'lostIsRank'" %} ${total_search_lost_is_rank}
      {% elsif metric_selector_conv_s2._parameter_value == "'lostIsBudget'" %} ${total_search_lost_is_budget}
      {% else %} ${total_impressions}
      {% endif %} ;;
    html:
      {% if metric_selector_conv_s2._parameter_value == "'ctr'"
         or metric_selector_conv_s2._parameter_value == "'convRate'"
         or metric_selector_conv_s2._parameter_value == "'impressionShare'" %}
        {{ value | times: 100 | round: 2 }}%
      {% elsif metric_selector_conv_s2._parameter_value == "'cost'"
         or metric_selector_conv_s2._parameter_value == "'revenue'"
         or metric_selector_conv_s2._parameter_value == "'cpc'"
         or metric_selector_conv_s2._parameter_value == "'cpm'"
         or metric_selector_conv_s2._parameter_value == "'cpa'" %}
        &#36;{{ value | round: 2 }}
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  # ===========================================================================
  # "Select 1st Metric" dropdown — independent copy for the Conversion tab's
  # "Top campaigns" chart.
  # ===========================================================================

  parameter: metric_selector_conv_s3 {
    group_label: "Dashboard Controls"
    label: "Select 1St Metric"
    description: "Metric plotted on the primary (left) axis."
    type: string
    default_value: "impressions"
    allowed_value: { label: "Impressions"            value: "impressions" }
    allowed_value: { label: "Clicks"                 value: "clicks" }
    allowed_value: { label: "Cost"                   value: "cost" }
    allowed_value: { label: "Conversions"            value: "conversions" }
    allowed_value: { label: "Revenue"                value: "revenue" }
    allowed_value: { label: "CTR"                    value: "ctr" }
    allowed_value: { label: "CPC"                    value: "cpc" }
    allowed_value: { label: "CPM"                    value: "cpm" }
    allowed_value: { label: "CPA"                    value: "cpa" }
    allowed_value: { label: "Conversion Rate"        value: "convRate" }
    allowed_value: { label: "ROAS"                   value: "roas" }
    allowed_value: { label: "Impression Share"       value: "impressionShare" }
    allowed_value: { label: "Search Lost IS (Rank)"  value: "lostIsRank" }
    allowed_value: { label: "Search Lost IS (Budget)" value: "lostIsBudget" }
  }

  measure: metric_conv_s3 {
    group_label: "Dashboard Controls"
    label: "Select Metric"
    label_from_parameter: metric_selector_conv_s3
    description: "Metric selected in the 'Select 1st Metric' dropdown."
    type: number
    sql:
      {% if metric_selector_conv_s3._parameter_value == "'clicks'" %} ${total_clicks}
      {% elsif metric_selector_conv_s3._parameter_value == "'cost'" %} ${total_cost}
      {% elsif metric_selector_conv_s3._parameter_value == "'conversions'" %} ${total_conversions_measure}
      {% elsif metric_selector_conv_s3._parameter_value == "'revenue'" %} ${total_revenue}
      {% elsif metric_selector_conv_s3._parameter_value == "'ctr'" %} ${ctr}
      {% elsif metric_selector_conv_s3._parameter_value == "'cpc'" %} ${cpc}
      {% elsif metric_selector_conv_s3._parameter_value == "'cpm'" %} ${cpm}
      {% elsif metric_selector_conv_s3._parameter_value == "'cpa'" %} ${cpa}
      {% elsif metric_selector_conv_s3._parameter_value == "'convRate'" %} ${conversion_rate}
      {% elsif metric_selector_conv_s3._parameter_value == "'roas'" %} ${roas}
      {% elsif metric_selector_conv_s3._parameter_value == "'impressionShare'" %} ${impression_share}
      {% elsif metric_selector_conv_s3._parameter_value == "'lostIsRank'" %} ${total_search_lost_is_rank}
      {% elsif metric_selector_conv_s3._parameter_value == "'lostIsBudget'" %} ${total_search_lost_is_budget}
      {% else %} ${total_impressions}
      {% endif %} ;;
    html:
      {% if metric_selector_conv_s3._parameter_value == "'ctr'"
         or metric_selector_conv_s3._parameter_value == "'convRate'"
         or metric_selector_conv_s3._parameter_value == "'impressionShare'" %}
        {{ value | times: 100 | round: 2 }}%
      {% elsif metric_selector_conv_s3._parameter_value == "'cost'"
         or metric_selector_conv_s3._parameter_value == "'revenue'"
         or metric_selector_conv_s3._parameter_value == "'cpc'"
         or metric_selector_conv_s3._parameter_value == "'cpm'"
         or metric_selector_conv_s3._parameter_value == "'cpa'" %}
        &#36;{{ value | round: 2 }}
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  # ===========================================================================
  # "Select 1st Metric" dropdown — independent copy for the Traffic tab's
  # "Performance Over Time" chart.
  # ===========================================================================

  # ===========================================================================
  # Traffic tab — Independent metric selectors per chart
  # ===========================================================================

  parameter: traffic_trend_metric_selector {
    group_label: "Dashboard Controls"
    label: "Select 1St Metric"
    description: "Metric plotted on the primary (left) axis."
    type: string
    default_value: "clicks"
    allowed_value: { label: "Impressions"            value: "impressions" }
    allowed_value: { label: "Clicks"                 value: "clicks" }
    allowed_value: { label: "Cost"                   value: "cost" }
    allowed_value: { label: "Conversions"            value: "conversions" }
    allowed_value: { label: "Revenue"                value: "revenue" }
    allowed_value: { label: "CTR"                    value: "ctr" }
    allowed_value: { label: "CPC"                    value: "cpc" }
    allowed_value: { label: "CPM"                    value: "cpm" }
    allowed_value: { label: "CPA"                    value: "cpa" }
    allowed_value: { label: "Conversion Rate"        value: "convRate" }
    allowed_value: { label: "ROAS"                   value: "roas" }
    allowed_value: { label: "Impression Share"       value: "impressionShare" }
    allowed_value: { label: "Search Lost IS (Rank)"  value: "lostIsRank" }
    allowed_value: { label: "Search Lost IS (Budget)" value: "lostIsBudget" }
  }

  measure: traffic_trend_metric_1 {
    group_label: "Dashboard Controls"
    label: "Select Metric"
    label_from_parameter: traffic_trend_metric_selector
    description: "Metric selected in the 'Select 1st Metric' dropdown."
    type: number
    sql:
      {% if traffic_trend_metric_selector._parameter_value == "'clicks'" %} ${total_clicks}
      {% elsif traffic_trend_metric_selector._parameter_value == "'cost'" %} ${total_cost}
      {% elsif traffic_trend_metric_selector._parameter_value == "'conversions'" %} ${total_conversions_filtered}
      {% elsif traffic_trend_metric_selector._parameter_value == "'revenue'" %} ${total_revenue}
      {% elsif traffic_trend_metric_selector._parameter_value == "'ctr'" %} ${ctr}
      {% elsif traffic_trend_metric_selector._parameter_value == "'cpc'" %} ${cpc}
      {% elsif traffic_trend_metric_selector._parameter_value == "'cpm'" %} ${cpm}
      {% elsif traffic_trend_metric_selector._parameter_value == "'cpa'" %} ${cpa_filtered}
      {% elsif traffic_trend_metric_selector._parameter_value == "'convRate'" %} ${conversion_rate_filtered}
      {% elsif traffic_trend_metric_selector._parameter_value == "'roas'" %} ${roas_filtered}
      {% elsif traffic_trend_metric_selector._parameter_value == "'impressionShare'" %} ${impression_share}
      {% elsif traffic_trend_metric_selector._parameter_value == "'lostIsRank'" %} ${total_search_lost_is_rank}
      {% elsif traffic_trend_metric_selector._parameter_value == "'lostIsBudget'" %} ${total_search_lost_is_budget}
      {% else %} ${total_impressions}
      {% endif %} ;;
    html:
      {% if traffic_trend_metric_selector._parameter_value == "'ctr'"
         or traffic_trend_metric_selector._parameter_value == "'convRate'"
         or traffic_trend_metric_selector._parameter_value == "'impressionShare'" %}
        {{ value | times: 100 | round: 2 }}%
      {% elsif traffic_trend_metric_selector._parameter_value == "'cost'"
         or traffic_trend_metric_selector._parameter_value == "'revenue'"
         or traffic_trend_metric_selector._parameter_value == "'cpc'"
         or traffic_trend_metric_selector._parameter_value == "'cpm'"
         or traffic_trend_metric_selector._parameter_value == "'cpa'" %}
        &#36;{{ value | round: 2 }}
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  parameter: dump_metric_selector {
    group_label: "Dashboard Controls"
    label: "Metric"
    description: "Metric shown in the 'Campaign dump' table."
    type: string
    default_value: "clicks"
    allowed_value: { label: "Impressions"             value: "impressions" }
    allowed_value: { label: "Clicks"                  value: "clicks" }
    allowed_value: { label: "Cost"                    value: "cost" }
    allowed_value: { label: "Conversions"             value: "conversions" }
    allowed_value: { label: "Revenue"                 value: "revenue" }
    allowed_value: { label: "CTR"                     value: "ctr" }
    allowed_value: { label: "CPC"                     value: "cpc" }
    allowed_value: { label: "CPM"                     value: "cpm" }
    allowed_value: { label: "CPA"                     value: "cpa" }
    allowed_value: { label: "Conversion Rate"         value: "convRate" }
    allowed_value: { label: "ROAS"                    value: "roas" }
    allowed_value: { label: "Impression Share"        value: "impressionShare" }
    allowed_value: { label: "Search Lost IS (Rank)"   value: "lostIsRank" }
    allowed_value: { label: "Search Lost IS (Budget)" value: "lostIsBudget" }
  }

  measure: dump_selected_metric {
    group_label: "Dashboard Controls"
    label: "Metric"
    label_from_parameter: dump_metric_selector
    description: "Metric selected in the 'Metric' dropdown for 'Campaign dump'."
    type: number
    sql:
      {% if dump_metric_selector._parameter_value == "'clicks'" %} ${total_clicks}
      {% elsif dump_metric_selector._parameter_value == "'cost'" %} ${total_cost}
      {% elsif dump_metric_selector._parameter_value == "'conversions'" %} ${total_conversions_filtered}
      {% elsif dump_metric_selector._parameter_value == "'revenue'" %} ${total_revenue}
      {% elsif dump_metric_selector._parameter_value == "'ctr'" %} ${ctr}
      {% elsif dump_metric_selector._parameter_value == "'cpc'" %} ${cpc}
      {% elsif dump_metric_selector._parameter_value == "'cpm'" %} ${cpm}
      {% elsif dump_metric_selector._parameter_value == "'cpa'" %} ${cpa_filtered}
      {% elsif dump_metric_selector._parameter_value == "'convRate'" %} ${conversion_rate_filtered}
      {% elsif dump_metric_selector._parameter_value == "'roas'" %} ${roas_filtered}
      {% elsif dump_metric_selector._parameter_value == "'impressionShare'" %} ${impression_share}
      {% elsif dump_metric_selector._parameter_value == "'lostIsRank'" %} ${total_search_lost_is_rank}
      {% elsif dump_metric_selector._parameter_value == "'lostIsBudget'" %} ${total_search_lost_is_budget}
      {% else %} ${total_impressions}
      {% endif %} ;;
    html:
      {% if dump_metric_selector._parameter_value == "'ctr'"
         or dump_metric_selector._parameter_value == "'convRate'"
         or dump_metric_selector._parameter_value == "'impressionShare'" %}
        {{ value | times: 100 | round: 2 }}%
      {% elsif dump_metric_selector._parameter_value == "'cost'"
         or dump_metric_selector._parameter_value == "'revenue'"
         or dump_metric_selector._parameter_value == "'cpc'"
         or dump_metric_selector._parameter_value == "'cpm'"
         or dump_metric_selector._parameter_value == "'cpa'" %}
        &#36;{{ value | round: 2 }}
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  parameter: traffic_breakdown_metric_selector {
    group_label: "Dashboard Controls"
    label: "Select 1St Metric"
    description: "Metric plotted on the primary (left) axis."
    type: string
    default_value: "impressions"
    allowed_value: { label: "Impressions"            value: "impressions" }
    allowed_value: { label: "Clicks"                 value: "clicks" }
    allowed_value: { label: "Cost"                   value: "cost" }
    allowed_value: { label: "Conversions"            value: "conversions" }
    allowed_value: { label: "Revenue"                value: "revenue" }
    allowed_value: { label: "CTR"                    value: "ctr" }
    allowed_value: { label: "CPC"                    value: "cpc" }
    allowed_value: { label: "CPM"                    value: "cpm" }
    allowed_value: { label: "CPA"                    value: "cpa" }
    allowed_value: { label: "Conversion Rate"        value: "convRate" }
    allowed_value: { label: "ROAS"                   value: "roas" }
    allowed_value: { label: "Impression Share"       value: "impressionShare" }
    allowed_value: { label: "Search Lost IS (Rank)"  value: "lostIsRank" }
    allowed_value: { label: "Search Lost IS (Budget)" value: "lostIsBudget" }
  }

  measure: traffic_breakdown_metric_1 {
    group_label: "Dashboard Controls"
    label: "Select Metric"
    label_from_parameter: traffic_breakdown_metric_selector
    description: "Metric selected in the 'Select 1st Metric' dropdown."
    type: number
    sql:
      {% if traffic_breakdown_metric_selector._parameter_value == "'clicks'" %} ${total_clicks}
      {% elsif traffic_breakdown_metric_selector._parameter_value == "'cost'" %} ${total_cost}
      {% elsif traffic_breakdown_metric_selector._parameter_value == "'conversions'" %} ${total_conversions_measure}
      {% elsif traffic_breakdown_metric_selector._parameter_value == "'revenue'" %} ${total_revenue}
      {% elsif traffic_breakdown_metric_selector._parameter_value == "'ctr'" %} ${ctr}
      {% elsif traffic_breakdown_metric_selector._parameter_value == "'cpc'" %} ${cpc}
      {% elsif traffic_breakdown_metric_selector._parameter_value == "'cpm'" %} ${cpm}
      {% elsif traffic_breakdown_metric_selector._parameter_value == "'cpa'" %} ${cpa}
      {% elsif traffic_breakdown_metric_selector._parameter_value == "'convRate'" %} ${conversion_rate}
      {% elsif traffic_breakdown_metric_selector._parameter_value == "'roas'" %} ${roas}
      {% elsif traffic_breakdown_metric_selector._parameter_value == "'impressionShare'" %} ${impression_share}
      {% elsif traffic_breakdown_metric_selector._parameter_value == "'lostIsRank'" %} ${total_search_lost_is_rank}
      {% elsif traffic_breakdown_metric_selector._parameter_value == "'lostIsBudget'" %} ${total_search_lost_is_budget}
      {% else %} ${total_impressions}
      {% endif %} ;;
    html:
      {% if traffic_breakdown_metric_selector._parameter_value == "'ctr'"
         or traffic_breakdown_metric_selector._parameter_value == "'convRate'"
         or traffic_breakdown_metric_selector._parameter_value == "'impressionShare'" %}
        {{ value | times: 100 | round: 2 }}%
      {% elsif traffic_breakdown_metric_selector._parameter_value == "'cost'"
         or traffic_breakdown_metric_selector._parameter_value == "'revenue'"
         or traffic_breakdown_metric_selector._parameter_value == "'cpc'"
         or traffic_breakdown_metric_selector._parameter_value == "'cpm'"
         or traffic_breakdown_metric_selector._parameter_value == "'cpa'" %}
        &#36;{{ value | round: 2 }}
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  parameter: traffic_campaign_metric_selector {
    group_label: "Dashboard Controls"
    label: "Select 1St Metric"
    description: "Metric plotted on the primary (left) axis."
    type: string
    default_value: "impressions"
    allowed_value: { label: "Impressions"            value: "impressions" }
    allowed_value: { label: "Clicks"                 value: "clicks" }
    allowed_value: { label: "Cost"                   value: "cost" }
    allowed_value: { label: "Conversions"            value: "conversions" }
    allowed_value: { label: "Revenue"                value: "revenue" }
    allowed_value: { label: "CTR"                    value: "ctr" }
    allowed_value: { label: "CPC"                    value: "cpc" }
    allowed_value: { label: "CPM"                    value: "cpm" }
    allowed_value: { label: "CPA"                    value: "cpa" }
    allowed_value: { label: "Conversion Rate"        value: "convRate" }
    allowed_value: { label: "ROAS"                   value: "roas" }
    allowed_value: { label: "Impression Share"       value: "impressionShare" }
    allowed_value: { label: "Search Lost IS (Rank)"  value: "lostIsRank" }
    allowed_value: { label: "Search Lost IS (Budget)" value: "lostIsBudget" }
  }

  measure: traffic_campaign_metric_1 {
    group_label: "Dashboard Controls"
    label: "Select Metric"
    label_from_parameter: traffic_campaign_metric_selector
    description: "Metric selected in the 'Select 1st Metric' dropdown."
    type: number
    sql:
      {% if traffic_campaign_metric_selector._parameter_value == "'clicks'" %} ${total_clicks}
      {% elsif traffic_campaign_metric_selector._parameter_value == "'cost'" %} ${total_cost}
      {% elsif traffic_campaign_metric_selector._parameter_value == "'conversions'" %} ${total_conversions_filtered}
      {% elsif traffic_campaign_metric_selector._parameter_value == "'revenue'" %} ${total_revenue}
      {% elsif traffic_campaign_metric_selector._parameter_value == "'ctr'" %} ${ctr}
      {% elsif traffic_campaign_metric_selector._parameter_value == "'cpc'" %} ${cpc}
      {% elsif traffic_campaign_metric_selector._parameter_value == "'cpm'" %} ${cpm}
      {% elsif traffic_campaign_metric_selector._parameter_value == "'cpa'" %} ${cpa_filtered}
      {% elsif traffic_campaign_metric_selector._parameter_value == "'convRate'" %} ${conversion_rate_filtered}
      {% elsif traffic_campaign_metric_selector._parameter_value == "'roas'" %} ${roas_filtered}
      {% elsif traffic_campaign_metric_selector._parameter_value == "'impressionShare'" %} ${impression_share}
      {% elsif traffic_campaign_metric_selector._parameter_value == "'lostIsRank'" %} ${total_search_lost_is_rank}
      {% elsif traffic_campaign_metric_selector._parameter_value == "'lostIsBudget'" %} ${total_search_lost_is_budget}
      {% else %} ${total_clicks}
      {% endif %} ;;
    html:
      {% if traffic_campaign_metric_selector._parameter_value == "'ctr'"
         or traffic_campaign_metric_selector._parameter_value == "'convRate'"
         or traffic_campaign_metric_selector._parameter_value == "'impressionShare'" %}
        {{ value | times: 100 | round: 2 }}%
      {% elsif traffic_campaign_metric_selector._parameter_value == "'cost'"
         or traffic_campaign_metric_selector._parameter_value == "'revenue'"
         or traffic_campaign_metric_selector._parameter_value == "'cpc'"
         or traffic_campaign_metric_selector._parameter_value == "'cpm'"
         or traffic_campaign_metric_selector._parameter_value == "'cpa'" %}
        &#36;{{ value | round: 2 }}
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  # ===========================================================================
  # Targeting tab — Independent metric selectors per chart
  # ===========================================================================

  parameter: targeting_trend_metric_selector {
    group_label: "Dashboard Controls"
    label: "Select 1St Metric"
    description: "Metric plotted on the primary (left) axis."
    type: string
    default_value: "impressions"
    allowed_value: { label: "Impressions"            value: "impressions" }
    allowed_value: { label: "Clicks"                 value: "clicks" }
    allowed_value: { label: "Cost"                   value: "cost" }
    allowed_value: { label: "Conversions"            value: "conversions" }
    allowed_value: { label: "Revenue"                value: "revenue" }
    allowed_value: { label: "CTR"                    value: "ctr" }
    allowed_value: { label: "CPC"                    value: "cpc" }
    allowed_value: { label: "CPM"                    value: "cpm" }
    allowed_value: { label: "CPA"                    value: "cpa" }
    allowed_value: { label: "Conversion Rate"        value: "convRate" }
    allowed_value: { label: "ROAS"                   value: "roas" }
    allowed_value: { label: "Impression Share"       value: "impressionShare" }
    allowed_value: { label: "Search Lost IS (Rank)"  value: "lostIsRank" }
    allowed_value: { label: "Search Lost IS (Budget)" value: "lostIsBudget" }
  }

  measure: targeting_trend_metric_1 {
    group_label: "Dashboard Controls"
    label: "Select Metric"
    label_from_parameter: targeting_trend_metric_selector
    description: "Metric selected in the 'Select 1st Metric' dropdown."
    type: number
    sql:
      {% if targeting_trend_metric_selector._parameter_value == "'clicks'" %} ${total_clicks}
      {% elsif targeting_trend_metric_selector._parameter_value == "'cost'" %} ${total_cost}
      {% elsif targeting_trend_metric_selector._parameter_value == "'conversions'" %} ${total_conversions_measure}
      {% elsif targeting_trend_metric_selector._parameter_value == "'revenue'" %} ${total_revenue}
      {% elsif targeting_trend_metric_selector._parameter_value == "'ctr'" %} ${ctr}
      {% elsif targeting_trend_metric_selector._parameter_value == "'cpc'" %} ${cpc}
      {% elsif targeting_trend_metric_selector._parameter_value == "'cpm'" %} ${cpm}
      {% elsif targeting_trend_metric_selector._parameter_value == "'cpa'" %} ${cpa}
      {% elsif targeting_trend_metric_selector._parameter_value == "'convRate'" %} ${conversion_rate}
      {% elsif targeting_trend_metric_selector._parameter_value == "'roas'" %} ${roas}
      {% elsif targeting_trend_metric_selector._parameter_value == "'impressionShare'" %} ${impression_share}
      {% elsif targeting_trend_metric_selector._parameter_value == "'lostIsRank'" %} ${total_search_lost_is_rank}
      {% elsif targeting_trend_metric_selector._parameter_value == "'lostIsBudget'" %} ${total_search_lost_is_budget}
      {% else %} ${total_impressions}
      {% endif %} ;;
    html:
      {% if targeting_trend_metric_selector._parameter_value == "'ctr'"
         or targeting_trend_metric_selector._parameter_value == "'convRate'"
         or targeting_trend_metric_selector._parameter_value == "'impressionShare'" %}
        {{ value | times: 100 | round: 2 }}%
      {% elsif targeting_trend_metric_selector._parameter_value == "'cost'"
         or targeting_trend_metric_selector._parameter_value == "'revenue'"
         or targeting_trend_metric_selector._parameter_value == "'cpc'"
         or targeting_trend_metric_selector._parameter_value == "'cpm'"
         or targeting_trend_metric_selector._parameter_value == "'cpa'" %}
        &#36;{{ value | round: 2 }}
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  parameter: targeting_search_metric_selector {
    group_label: "Dashboard Controls"
    label: "Select 1St Metric"
    description: "Metric plotted on the primary (left) axis."
    type: string
    default_value: "impressions"
    allowed_value: { label: "Impressions"            value: "impressions" }
    allowed_value: { label: "Clicks"                 value: "clicks" }
    allowed_value: { label: "Cost"                   value: "cost" }
    allowed_value: { label: "Conversions"            value: "conversions" }
    allowed_value: { label: "Revenue"                value: "revenue" }
    allowed_value: { label: "CTR"                    value: "ctr" }
    allowed_value: { label: "CPC"                    value: "cpc" }
    allowed_value: { label: "CPM"                    value: "cpm" }
    allowed_value: { label: "CPA"                    value: "cpa" }
    allowed_value: { label: "Conversion Rate"        value: "convRate" }
    allowed_value: { label: "ROAS"                   value: "roas" }
    allowed_value: { label: "Impression Share"       value: "impressionShare" }
    allowed_value: { label: "Search Lost IS (Rank)"  value: "lostIsRank" }
    allowed_value: { label: "Search Lost IS (Budget)" value: "lostIsBudget" }
  }

  # ===========================================================================
  # ===========================================================================
  #  search_dashboard_v2 — "Paid Search Reporting Suite" metric layer
  #
  #  Port of the v1.5 interactive prototype
  #  (paid-search-reporting-suite-v1.5-prototype.html) onto this Explore.
  #
  #  Three ideas carry the whole port:
  #
  #  1. ONE comparison window engine (`comparison_mode` + the `cmp_*`
  #     measures). The prototype has two different comparison controls — the
  #     Overview's "Compare" pill (previous period / previous year / none) and
  #     the Pacing page's "Comparison window" button group (WoW, MoM, YoY,
  #     rolling 7/14/28, QTD, YTD). Both resolve to the same thing: a current
  #     window and a prior window. So they share one parameter and one set of
  #     windowed measures; the two pages just listen different dashboard
  #     filters into `comparison_mode`.
  #
  #  2. Windowed measures read the date range through the TEMPLATED filter
  #     `scorecard_date_range`, never through a field filter on `date_date`.
  #     A field filter becomes a WHERE clause and would delete the prior
  #     window's rows before the comparison can be computed. Tiles that need
  #     a comparison also carry `in_cmp_scope: "yes"` so the scan still prunes
  #     to the two windows.
  #
  #  3. ONE flexible metric selector (`flex_metric_selector`) and ONE flexible
  #     dimension selector (`flex_dimension_selector`) serve every "View
  #     controls" strip in the prototype. A LookML parameter is resolved per
  #     tile query, so N dashboard filters listening into the same parameter
  #     give N independently-controlled tiles — the prototype's per-tile view
  #     controls, without N copies of the same measure.
  #
  #  Not modelled, because the source table has no column for them: auction
  #  insights (competitor impression share, overlap, outranking), landing
  #  pages, audiences, ad creative / ad strength, quality score, and
  #  top-of-page / absolute-top rates. The prototype's Country filter is
  #  replaced by Brand / Non-Brand, which this table does carry.
  #
  #  Grain: the source table stacks three grains in one table (Granularity =
  #  AdGroup / Keyword / Search Term). Every dashboard tile pins one of
  #  them, exactly as search_dashboard.dashboard.lookml already does.
  # ===========================================================================
  # ===========================================================================

  # ---------------------------------------------------------------------------
  # Comparison window engine
  # ---------------------------------------------------------------------------

  # Deliberately without a default_value. The cmp_* dimensions read it first and
  # fall through to Date Range when it is empty, which is how a tile that does
  # not listen to Comparison Window still resolves its own window. A default
  # here would set it on every tile and take the Date Range branch away.

  # `scorecard_date_range` (defined further up this file) is the templated
  # "Date Range" filter. When the dashboard has not set it, the windows fall
  # back to the last 28 days of data so a tile is never empty.
  #
  # The five window bounds below are SQL helpers, not fields anyone selects, so
  # they are declared `type: string` even though every one of them returns a
  # DATE. A `type: date` dimension is rendered as TO_CHAR(TO_DATE(x),
  # 'YYYY-MM-DD') wherever it is referenced — Looker normalises dates for
  # display — and the DATEADD, DATEDIFF and DATE_TRUNC calls wrapped around
  # these would then be handed a VARCHAR. `type: string` inlines the SQL
  # untouched, and Snowflake keeps the real DATE type. Dimensions that are
  # actually displayed, such as longrun_bucket, stay `type: date`.

  # The trend charts take their own selectors rather than the shared
  # plain_metric_selector. The prototype offers five metrics there and pairs
  # each with a rate, while the Pacing tiles that share plain_metric_selector
  # need its full list; splitting them lets each keep what it needs. Looker
  # parameters cannot vary their options by another parameter, so the pairing
  # list is the fixed one the prototype shows against Spend.

  # flex_metric and flex_metric_prior do this for the Portfolio tiles; these
  # are the same idea over the Trend selectors, so the chart names its series
  # after fields rather than after a pivot whose labels follow the selector.

  # Coverage answers a narrower question than the portfolio tiles, so it takes
  # its own selector instead of flex_metric_selector's fifteen measures. All
  # three are shares of eligible demand, which is why the chart can plot the
  # chosen one as a single line.

  # The scorecards read a change as a worded pill rather than a bare percent.
  # These carry the same wording and thresholds into the tables beside it.

  # v3 sets the page question on its own surface, left aligned. v2 reads the
  # plain cmp_window_caption_overview and is unaffected by the styling here.

  # A comparison row's own date belongs to the prior window, so plotting it
  # would stretch the axis across both windows. This reports every row under
  # the CURRENT window's date for its offset, which is what "aligned by
  # position" means: day 1 of either window shares one x value. Pivot
  # cmp_window_label over this to get the two series under real dates.

  # The Overview's caption leads with the page's question; Pacing's caption
  # carries its own title and wants the dates alone. Same dates either way,
  # so this borrows the SQL rather than restating it.

  # --------------------------------------------------------------------------
  # Windowed base measures. Everything selectable is built out of these.
  # --------------------------------------------------------------------------

  # CPM is cost over impressions, so it takes the unfiltered sides of the
  # window the way CPC does — Selected Conversion has no bearing on either.

  # View-through conversions are not filtered by Selected Conversion. Google
  # carries them only on Keyword rows (Conversion_Type "Keyword Metrics", not a
  # real conversion); Microsoft Ads on its Keyword rows; Facebook, LinkedIn,
  # Reddit and DV360 on their AdGroup conversion rows. So on the v3 tiles,
  # which pin granularity to AdGroup, only the social and programmatic
  # publishers contribute.

  # --------------------------------------------------------------------------
  # The flexible metric selector: one parameter, one trio of measures, reused
  # by every "View controls" strip in the prototype. Each tile listens its own
  # dashboard filter into `flex_metric_selector`, so each tile picks its own
  # metric independently.
  # --------------------------------------------------------------------------

  # --------------------------------------------------------------------------
  # The same selector without the coverage metrics. Impression share, click
  # share and lost impression share need Available_Impressions, which only the
  # AdGroup rows carry — offering them on a Keyword or Search Term tile
  # would hand back a column of zeroes.
  # --------------------------------------------------------------------------

  # --------------------------------------------------------------------------
  # Dimension pickers, one per grain.
  #
  # The prototype has a single "View by" control per tile. Here it has to be one
  # control per grain instead: offering "Keyword" on a tile pinned to AdGroup
  # rows would return a single null row, so each picker only lists the
  # dimensions that are populated at the grain its tile pins.
  # --------------------------------------------------------------------------

  # --------------------------------------------------------------------------
  # Dimensions the prototype shows that the raw table does not carry ready-made
  # --------------------------------------------------------------------------

  # --------------------------------------------------------------------------
  # Coverage shares
  #
  # Impression share, lost IS (rank) and lost IS (budget) are defined here
  # against ELIGIBLE IMPRESSIONS — impressions + lost to rank + lost to budget —
  # rather than against the Available_Impressions column. Two reasons:
  #
  #   * The three shares then satisfy the platform identity, summing to 1. A
  #     reader can take them at face value.
  #   * Available_Impressions does not cohere with the lost-impression columns
  #     in this source. Over a recent week it reports 2.07M available against
  #     3.62M impressions lost to rank, and 546 rows carry lost-to-rank numbers
  #     with Available_Impressions at 0. Dividing by it returns shares over
  #     100% — Performance Max reads 235% impression share.
  #
  # The existing `impression_share` and `search_lost_is_rank_pct_static_metrics`
  # are left alone: the v1 dashboards are built on them, and the second one
  # divides an AVERAGE by a SUM, which is what was hiding the problem.
  #
  # `click_share` still divides by Available_Clicks; that column has no
  # equivalent identity to fall back on. Read it as indicative.
  # --------------------------------------------------------------------------

  # --------------------------------------------------------------------------
  # Coverage trend window (the prototype's fixed "last 16 weeks" line chart)
  # --------------------------------------------------------------------------

  # --------------------------------------------------------------------------
  # Longer-run trend (26 weeks or 20 months, independent of the date filter)
  # --------------------------------------------------------------------------

  # v3 copies of the three fields above. The spec replaces the single
  # "Monthly, 20 Months" option with 13 and 24 months, and a 20-month value
  # that no longer exists would break any saved v2 link that carries it, so
  # search_dashboard_v2 keeps longrun_grain / longrun_bucket /
  # in_longrun_window untouched and v3 reads these instead.

  # --------------------------------------------------------------------------
  # Plain selectable measures. These honour the dashboard Date Range as an
  # ordinary WHERE clause, for the tiles that trend a single period.
  # --------------------------------------------------------------------------

  # The Cumulative chart gets its own selector and measure. A running total
  # only reads as a running total on a metric you can add up, so the spec gives
  # it five volume metrics while Longer Run Metric keeps the full list. The two
  # used to share plain_metric_selector, which meant one list had to serve both.
  # plain_metric stays as it is: search_dashboard_v2 still points its own
  # Cumulative Metric filter at plain_metric_selector and reads plain_metric.

  # --------------------------------------------------------------------------
  # Fixed windowed KPIs. The Pacing page shows the same six every time, so
  # they get their own named measures instead of going through a selector.
  # --------------------------------------------------------------------------

  # --------------------------------------------------------------------------
  # Performance snapshot: six cards remapped by one "Metric set" control.
  #
  # Each slot keeps its own `kpi_N_selector` parameter whose allowed_values are
  # the SET names but whose labels are the METRIC names, so the card title reads
  # "CPA" rather than "Core". Every card element listens the single "Metric set"
  # dashboard filter into its own slot parameter.
  #
  # The prototype's Coverage set ends with top-of-page rate and absolute-top
  # rate; neither column exists here, so those two slots carry click share and
  # spend instead.
  # --------------------------------------------------------------------------

  # ===========================================================================
  # Selected-conversion family
  #
  # Cost, impressions and clicks live only on the Static Metrics row; conversions
  # and revenue only on the conversion-type rows. So filtering a query by
  # conversion type would zero the cost and take CPA, ROAS, CTR and CPC with it.
  #
  # These measures carry the Conversion Type condition on the conversions and
  # revenue legs alone, and reuse cmp_cost_* and cmp_clicks_* untouched. The
  # pattern is cpa_filtered's, applied to the comparison-window family.
  #
  # With no conversion type selected the condition passes every row, so each of
  # these returns exactly what its win_* twin returns.
  # ===========================================================================

  # The cost leg is cmp_cost_*, never a filtered copy of it.

  # ---------------------------------------------------------------------------
  # Performance snapshot cards, answering Selected Conversion.
  #
  # Parallel copies of kpi_2..kpi_6. They read the same kpi_N_selector parameters
  # as the originals -- nothing there is edited -- and differ only in the twelve
  # slots that resolve to a conversion-derived measure, which point at the _sel
  # building blocks instead. kpi_1 has no such slot (Spend, Clicks, Impressions)
  # and therefore has no copy.
  # ---------------------------------------------------------------------------

  # ---------------------------------------------------------------------------
  # Selected Conversion, over a single period.
  #
  # The cmp_* family already has its _sel counterparts for the tiles that
  # compare two windows. These are the same idea for the tiles that trend one
  # period and therefore read the direct measures. The cost and click legs are
  # never filtered, so Spend, Impressions, Clicks, CTR and CPC do not move with
  # the filter and only the conversion-derived numbers do.
  # ---------------------------------------------------------------------------

  # ---------------------------------------------------------------------------
  # What Converts, by Conversion Type.
  #
  # Its own selector, because the spec gives this tile a short list of its own:
  # Conversions, Revenue, Value per Conversion and Share of Conversions. It used
  # to share flex_basic_metric_selector with five other breakdowns, so it also
  # offered Spend, Impressions, Clicks, CTR and CPC -- all of which are blank
  # here, because cost and traffic sit on the "Static Metrics" rows this tile
  # excludes.
  #
  # Share of Conversions is each type's share of the conversions in the window,
  # so it is the one measure here that reads across the other rows. The tile does
  # not answer Selected Conversion by design, so these read the unfiltered cmp_*
  # family rather than the _sel one.
  # ---------------------------------------------------------------------------

  # ---------------------------------------------------------------------------
  # Longer-Run Trend, paired series.
  #
  # Split off plain_paired_metric_selector, which it shared with Efficiency
  # Metric. The spec gives the dual-axis Paired With selectors the full metric
  # list plus None, while Efficiency Metric keeps the efficiency metrics only,
  # so one list could no longer serve both.
  # ---------------------------------------------------------------------------

}
