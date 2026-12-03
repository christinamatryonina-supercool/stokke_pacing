view: stokke_pacing_looker_dtable {
  sql_table_name: "DBO"."Stokke_Pacing_Looker_dtable" ;;

  dimension: account {
    type: string
    sql: ${TABLE}."Account" ;;
  }
  dimension: account_id {
    type: string
    sql: ${TABLE}."Account_ID" ;;
  }
  dimension: ad_group {
    type: string
    sql: ${TABLE}."AdGroup" ;;
  }
  dimension: ad_group_id {
    type: string
    sql: ${TABLE}."AdGroup_ID" ;;
  }
  dimension: available_clicks {
    type: number
    sql: ${TABLE}."Available_Clicks" ;;
  }
  dimension: available_impressions {
    type: number
    sql: ${TABLE}."Available_Impressions" ;;
  }
  dimension: brand_non_brand {
    type: string
    sql: ${TABLE}."Brand_Non_Brand" ;;
  }
  dimension: budget {
    type: number
    sql: ${TABLE}."Budget" ;;
  }
  dimension: budget_line_item {
    type: string
    sql: ${TABLE}."Budget_Line_Item" ;;
  }
  dimension: campaign {
    type: string
    sql: ${TABLE}."Campaign" ;;
  }
  dimension: campaign_id {
    type: string
    sql: ${TABLE}."Campaign_ID" ;;
  }
  dimension: channel {
    type: string
    sql: ${TABLE}."Channel" ;;
  }
  dimension: click_through_conversions {
    type: number
    sql: ${TABLE}."Click_Through_Conversions" ;;
  }
  dimension: clicks {
    type: number
    sql: ${TABLE}."Clicks" ;;
  }
  dimension: client {
    type: string
    sql: ${TABLE}."Client" ;;
  }
  dimension: client_id {
    type: string
    sql: ${TABLE}."Client_ID" ;;
  }
  dimension: conversion_type {
    type: string
    sql: ${TABLE}."Conversion_Type" ;;
  }
  dimension: cost {
    type: number
    sql: ${TABLE}."Cost" ;;
  }
  dimension_group: date {
    type: time
    timeframes: [raw, date, week, month, quarter, year]
    convert_tz: no
    datatype: date
    sql: ${TABLE}."Date" ;;
  }
  dimension: device {
    type: string
    sql: ${TABLE}."Device" ;;
  }
  dimension: device_group {
    type: string
    label: "Device Group"
    description: "Device normalised across publishers: Desktop / Mobile / Tablet / CTV / Other / Mixed. LinkedIn and Reddit have no device split and read Mixed."
    sql: CASE
           WHEN UPPER(${device}) = 'MIXED' THEN 'Mixed'
           WHEN UPPER(${device}) IN ('DESKTOP', 'COMPUTER', 'COMPUTERS') THEN 'Desktop'
           WHEN UPPER(${device}) IN ('MOBILE', 'PHONE', 'SMART PHONE', 'SMARTPHONE', 'IPHONE', 'ANDROID_SMARTPHONE', 'IPOD') THEN 'Mobile'
           WHEN UPPER(${device}) IN ('TABLET', 'IPAD', 'ANDROID_TABLET') THEN 'Tablet'
           WHEN UPPER(${device}) IN ('CONNECTED_TV', 'CONNECTED TV', 'CONNECTED TVS', 'SET TOP BOX') THEN 'CTV'
           ELSE 'Other'
         END ;;
  }
  dimension: impressions {
    type: number
    sql: ${TABLE}."Impressions" ;;
  }
  dimension: keyword {
    type: string
    sql: ${TABLE}."Keyword" ;;
  }
  dimension: keyword_match_type {
    type: string
    sql: ${TABLE}."Keyword_Match_Type" ;;
  }
  dimension: media_channel {
    type: string
    label: "Media Channel"
    description: "Cross-channel bucket: Paid Search (Google Ads, Microsoft Ads), Paid Social (Facebook Ads, LinkedIn, Reddit), Programmatic (DV360)."
    sql: ${TABLE}."Media_Channel" ;;
  }
  dimension: publisher {
    type: string
    sql: ${TABLE}."Publisher" ;;
  }
  dimension: revenue {
    type: number
    sql: ${TABLE}."Revenue" ;;
  }
  dimension: search_impressions_lost_to_budget {
    type: number
    sql: ${TABLE}."Search_Impressions_Lost_to_Budget" ;;
  }
  dimension: search_impressions_lost_to_rank {
    type: number
    sql: ${TABLE}."Search_Impressions_Lost_to_Rank" ;;
  }
  dimension: search_term {
    type: string
    sql: ${TABLE}."Search_Term" ;;
  }
  dimension: segment_1 {
    type: string
    sql: ${TABLE}."Segment_1" ;;
  }
  dimension: segment_2 {
    type: string
    sql: ${TABLE}."Segment_2" ;;
  }
  dimension: segment_3 {
    type: string
    sql: ${TABLE}."Segment_3" ;;
  }
  dimension: source {
    type: string
    sql: ${TABLE}."Source" ;;
  }
  dimension: granularity {
    type: string
    sql: ${TABLE}."Granularity" ;;
  }
  dimension: total_conversions {
    type: number
    sql: ${TABLE}."Total_Conversions" ;;
  }
  dimension: view_through_conversions {
    type: number
    sql: ${TABLE}."View_Through_Conversions" ;;
  }

  dimension: impression_share_row {
    type: number
    sql: CASE WHEN ${TABLE}."Available_Impressions" = 0 THEN NULL
         ELSE ${TABLE}."Impressions"::FLOAT / ${TABLE}."Available_Impressions" END ;;
  }

  dimension: max_date_in_data {
    hidden: yes
    type: date
    sql: (SELECT MAX("Date"::DATE) FROM "DBO"."Stokke_Pacing_Looker_dtable") ;;
  }

  filter: conversion_type_filter {
    type: string
    suggest_dimension: conversion_type
    label: "Conversion Type"
  }

  # DTB-121: publisher-qualified conversion type, so a conversion group can
  # pick an action on one publisher only (e.g. "LinkedIn / All Lead" without
  # "Facebook Ads / All Lead"). Used by the Reporting Suite Checkr app.
  dimension: conversion_key {
    type: string
    hidden: yes
    sql: ${publisher} || ' / ' || ${conversion_type} ;;
  }

  # Optional, additive: the _filtered measures respect it in addition to
  # conversion_type_filter. When it is empty, {% condition %} renders as 1=1,
  # so every existing use of conversion_type_filter behaves exactly as before.
  # Visible so the Conversational Analytics agent can apply a publisher-specific
  # conversion definition (e.g. Leads) with the _filtered measures.
  filter: conversion_key_filter {
    type: string
    group_label: "Conversion Filters"
    suggest_dimension: conversion_key
    label: "Conversion Key (Publisher / Conversion Type)"
    description: "Limits the _filtered conversion measures (conversions, revenue, CPA, conversion rate, ROAS) to exact Publisher / Conversion Type pairs, e.g. \"LinkedIn / All Lead\". Spend, clicks and impressions are never filtered. Combines with Conversion Type (AND)."
  }

  dimension: conversion_type_matches_filter {
    type: yesno
    hidden: yes
    sql:
      {% condition conversion_type_filter %}
        ${conversion_type}
      {% endcondition %}
      AND
      {% condition conversion_key_filter %}
        ${conversion_key}
      {% endcondition %} ;;
  }

  measure: count {
    type: count
  }
}
