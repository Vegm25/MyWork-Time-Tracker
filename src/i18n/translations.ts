import type { LanguageCode } from '../types';
import { STANDALONE_HTML_FILENAME } from '../version';

export interface TranslationDict {
  appName: string;
  nav: {
    dashboard: string;
    calendar: string;
    entry: string;
    history: string;
    reports: string;
    settings: string;
    logWork: string;
    more: string;
    collapseMenu: string;
    expandMenu: string;
  };
  units: {
    h: string;
    m: string;
    hours: string;
    minutes: string;
    days: string;
    breaks: string;
  };
  dayTypes: {
    label: string;
    work: string;
    weekly_off: string;
    sick_leave: string;
    personal_leave: string;
    offShort: string;
    sickShort: string;
    leaveShort: string;
    leaveSummaryNotice: string;
  };
  company: {
    sectionTitle: string;
    sectionDesc: string;
    nameLabel: string;
    namePlaceholder: string;
    locationLabel: string;
    locationPlaceholder: string;
    workplacePrefix: string;
    notConfiguredHint: string;
  };
  dashboard: {
    title: string;
    subtitle: string;
    todaysWorkHours: string;
    todaysOvertime: string;
    thisWeekOvertime: string;
    thisMonthOvertime: string;
    totalAccumulatedOvertime: string;
    workingDays: string;
    leaveDaysCount: string;
    yearlyOvertime: string;
    regularHoursLabel: string;
    overtimeLabel: string;
    todayStatusLogged: string;
    todayStatusNotLogged: string;
    logTodayBtn: string;
    editTodayBtn: string;
    recentRecordsTitle: string;
    viewAllHistory: string;
    emptyTitle: string;
    emptyDesc: string;
    logFirstEntry: string;
    scheduleSummary: string;
    methodActualShort: string;
    methodFinishShort: string;
  };
  entry: {
    newTitle: string;
    editTitle: string;
    subtitle: string;
    workDate: string;
    actualStartTime: string;
    actualFinishTime: string;
    crossesMidnight: string;
    crossesMidnightHint: string;
    duplicateDateNotice: string;
    loadExistingRecord: string;
    postTimeSection: string;
    postTimeDesc: string;
    postTimeTakenBtn: string;
    postTimeNotTakenBtn: string;
    postTimeNotTakenOtNote: string;
    recordPostTime: string;
    postTimeDate: string;
    postTimeStart: string;
    postTimeEnd: string;
    postTimeDuration: string;
    postTimeCompleted: string;
    useDefaultPostTime: string;
    teaBreaksSection: string;
    teaBreaksDesc: string;
    teaBreakCompleted: string;
    teaBreakTakenBtn: string;
    teaBreakNotTakenBtn: string;
    teaBreakNotTakenNote: string;
    useDefaultTeaBreak: string;
    addTeaBreak: string;
    breakStart: string;
    breakEnd: string;
    breakDuration: string;
    breakNotes: string;
    breakNotesPlaceholder: string;
    removeBreak: string;
    noTeaBreaks: string;
    notesLabel: string;
    notesPlaceholder: string;
    liveCalculationTitle: string;
    totalElapsed: string;
    postTimeLabel: string;
    teaBreaksTotal: string;
    actualWorkingTime: string;
    regularWorkingHours: string;
    overtimeHours: string;
    deductedAsUnpaid: string;
    addedToOvertime: string;
    recordedSeparately: string;
    paidNoDeduction: string;
    saveRecord: string;
    updateRecord: string;
    cancelEdit: string;
    resetForm: string;
    useDefaultTimes: string;
    validationDateRequired: string;
    validationTimesRequired: string;
    validationZeroDuration: string;
    validationPostTimeInvalid: string;
    validationBreakInvalid: string;
    savedSuccess: string;
    updatedSuccess: string;
    oldDateSavedTitle: string;
    oldDateNextQuestion: string;
    oldDateYesNextDay: string;
    oldDateNoToday: string;
  };
  history: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    filterAll: string;
    filterOvertimeOnly: string;
    filterRegularOnly: string;
    filterLeavesOnly: string;
    colDate: string;
    colStartTime: string;
    colFinishTime: string;
    colPostTime: string;
    colTeaBreaks: string;
    colRegularHours: string;
    colOvertime: string;
    colTotalHours: string;
    colActions: string;
    viewBtn: string;
    editBtn: string;
    deleteBtn: string;
    notRecorded: string;
    notTakenOtLabel: string;
    notTakenOtSuffix: string;
    teaBreakTakenPaidLabel: string;
    teaBreakNotTakenLabel: string;
    completed: string;
    pending: string;
    noBreaks: string;
    emptyTitle: string;
    emptyDesc: string;
    detailModalTitle: string;
    closeBtn: string;
    confirmDeleteTitle: string;
    confirmDeleteMsg: string;
    confirmDeleteBtn: string;
    cancelBtn: string;
    deletedSuccess: string;
    midnightBadge: string;
  };
  calendar: {
    title: string;
    subtitle: string;
    prevMonth: string;
    nextMonth: string;
    todayBtn: string;
    legendWorkingOvertime: string;
    legendWorkingNormal: string;
    legendLeaveOrOff: string;
    legendMissingRecord: string;
    legendFutureOrOff: string;
    weekdaysShort: string[];
    overtimeTag: string;
    regularTag: string;
    missingTag: string;
    clickHint: string;
    monthViewBtn: string;
    weekViewBtn: string;
    weekTitle: string;
    prevWeek: string;
    nextWeek: string;
    weekSummaryTitle: string;
    tapToLogBtn: string;
    tapToEditBtn: string;
  };
  reports: {
    title: string;
    subtitle: string;
    dailyReport: string;
    weeklyReport: string;
    monthlyReport: string;
    yearlyReport: string;
    startDate: string;
    endDate: string;
    presetThisWeek: string;
    presetThisMonth: string;
    presetThisYear: string;
    presetAllTime: string;
    exportFilteredCsv: string;
    summaryWorkingDays: string;
    summaryLeaveDays: string;
    summaryRegularHours: string;
    summaryOvertimeHours: string;
    summaryTotalWorking: string;
    summaryPostTime: string;
    summaryTeaBreaks: string;
    periodColumn: string;
    daysColumn: string;
    regularColumn: string;
    overtimeColumn: string;
    totalColumn: string;
    monthlyOvertimeNotice: string;
    noDataInRange: string;
  };
  settings: {
    title: string;
    subtitle: string;
    scheduleSection: string;
    scheduleNote: string;
    regularStartTime: string;
    regularFinishTime: string;
    scheduledDuration: string;
    regularWorkingAllowance: string;
    regularPostStartTime: string;
    regularPostFinishTime: string;
    regularPostDuration: string;
    defaultPostTimeMins: string;
    regularTeaBreakStartTime: string;
    regularTeaBreakFinishTime: string;
    regularTeaBreakDuration: string;
    overtimeMethodSection: string;
    methodActualTitle: string;
    methodActualDesc: string;
    methodFinishTitle: string;
    methodFinishDesc: string;
    breakRulesSection: string;
    postTimeUnpaidLabel: string;
    postTimeUnpaidDesc: string;
    teaBreaksUnpaidLabel: string;
    teaBreaksUnpaidDesc: string;
    appearanceSection: string;
    themeLabel: string;
    themeGray: string;
    themeDark: string;
    themeDarkGreen: string;
    themeDarkBlue: string;
    languageLabel: string;
    timeFormatLabel: string;
    format12h: string;
    format24h: string;
    saveSettingsBtn: string;
    resetScheduleBtn: string;
    settingsSavedSuccess: string;
    dataManagementSection: string;
    dataManagementDesc: string;
    encryptedBackupTitle: string;
    encryptedBackupDesc: string;
    passwordLabel: string;
    confirmPasswordLabel: string;
    passwordMinLength: string;
    passwordMismatch: string;
    downloadEncryptedBtn: string;
    restoreEncryptedBtn: string;
    enterDecryptPassword: string;
    decryptAndPreviewBtn: string;
    decryptError: string;
    jsonBackupTitle: string;
    jsonBackupDesc: string;
    downloadJsonBtn: string;
    restoreJsonBtn: string;
    exportCsvBtn: string;
    standaloneHtmlTitle: string;
    standaloneHtmlDesc: string;
    downloadStandaloneBtn: string;
    restorePreviewTitle: string;
    restorePreviewInfo: string;
    restoreModeMerge: string;
    restoreModeReplace: string;
    confirmRestoreBtn: string;
    restoreSuccess: string;
    invalidBackupFile: string;
  };
  appInfo: {
    sectionTitle: string;
    sectionDesc: string;
    appNameLabel: string;
    versionLabel: string;
    schemaLabel: string;
    totalRecordsLabel: string;
    storageUsedLabel: string;
    pwaStatusLabel: string;
    statusReady: string;
    statusChecking: string;
    statusUpdateAvailable: string;
    statusUpdated: string;
    statusUnsupported: string;
    lastCheckedLabel: string;
    checkUpdatesBtn: string;
    installedModeLabel: string;
    browserModeLabel: string;
    compatibilityLabel: string;
    compatibilityValue: string;
  };
  pwa: {
    installAppBtn: string;
    installIOSBtn: string;
    iosGuideTitle: string;
    iosGuideSteps: string;
    offlineBanner: string;
    installSectionTitle: string;
    installSectionDesc: string;
    manualInstallHint: string;
  };
  auth: {
    headerSignInBtn: string;
    headerSyncing: string;
    headerSynced: string;
    headerVerifyNeeded: string;
    modalTitle: string;
    modalSubtitle: string;
    signInTab: string;
    createAccountTab: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    displayNameLabel: string;
    displayNamePlaceholder: string;
    signInBtn: string;
    createAccountBtn: string;
    forgotPasswordBtn: string;
    resetEmailSent: string;
    orDivider: string;
    googleSignInBtn: string;
    verifyEmailTitle: string;
    verifyEmailDesc: string;
    refreshVerifyBtn: string;
    resendVerifyBtn: string;
    verifySentNotice: string;
    notVerifiedYet: string;
    signedInTitle: string;
    accountEmailLabel: string;
    syncStatusLabel: string;
    syncedRecordsLabel: string;
    lastSyncedLabel: string;
    syncNowBtn: string;
    signOutBtn: string;
    signedOutSuccess: string;
    signedInSuccess: string;
    accountCreatedSuccess: string;
    syncCompleteNotice: string;
    quotaExceededMsg: string;
    emailNotEnabledHint: string;
    invalidCredentialsErr: string;
    emailInUseErr: string;
    weakPasswordErr: string;
    genericAuthErr: string;
    settingsSectionTitle: string;
    settingsSectionDesc: string;
    manageAccountBtn: string;
    freePlanNote: string;
  };
  pinLock: {
    sectionTitle: string;
    sectionDesc: string;
    statusEnabled: string;
    statusDisabled: string;
    newPinLabel: string;
    confirmPinLabel: string;
    currentPinLabel: string;
    pinPlaceholder: string;
    setPinBtn: string;
    changePinBtn: string;
    disablePinBtn: string;
    lockNowBtn: string;
    lockOnBackgroundLabel: string;
    lockOnBackgroundDesc: string;
    pinFormatError: string;
    pinMismatchError: string;
    wrongPinError: string;
    pinSavedSuccess: string;
    pinDisabledSuccess: string;
    lockScreenTitle: string;
    lockScreenSubtitle: string;
    clearBtn: string;
    forgotPinBtn: string;
    forgotPinTitle: string;
    forgotPinDesc: string;
    confirmResetPinBtn: string;
    pinResetDone: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, TranslationDict> = {
  en: {
    appName: 'MyWork Time',
    nav: {
      dashboard: 'Dashboard',
      calendar: 'Calendar',
      entry: 'Daily Entry',
      history: 'History',
      reports: 'Reports',
      settings: 'Settings',
      logWork: 'Log Work',
      more: 'More',
      collapseMenu: 'Icon Menu',
      expandMenu: 'Expand Menu',
    },
    units: {
      h: 'h',
      m: 'm',
      hours: 'hours',
      minutes: 'minutes',
      days: 'days',
      breaks: 'breaks',
    },
    dayTypes: {
      label: 'Day Type',
      work: 'Work Day',
      weekly_off: 'Week-end',
      sick_leave: 'Sick Leave',
      personal_leave: 'Personal / Other Leave',
      offShort: 'Week-end',
      sickShort: 'Sick',
      leaveShort: 'Leave',
      leaveSummaryNotice: 'Recorded as a leave / Week-end day in Work Records (0h working & 0h overtime).',
    },
    company: {
      sectionTitle: 'Company & Workplace Details',
      sectionDesc: 'Displayed across all screens, Work Records, Reports, and exported spreadsheets.',
      nameLabel: 'Company / Work Name',
      namePlaceholder: 'e.g. Ansamble',
      locationLabel: 'Location / City',
      locationPlaceholder: 'e.g. Arpajon',
      workplacePrefix: 'Workplace',
      notConfiguredHint: 'Set Company Name & Location in Settings',
    },
    dashboard: {
      title: 'Work & Overtime Overview',
      subtitle: 'Independent daily hours, Post Time, Tea Breaks, leaves, and overtime tracking.',
      todaysWorkHours: "Today's Work Hours",
      todaysOvertime: "Today's Overtime",
      thisWeekOvertime: "This Week's Overtime",
      thisMonthOvertime: "This Month's Overtime",
      totalAccumulatedOvertime: 'Total Accumulated Overtime',
      workingDays: 'Working Days',
      leaveDaysCount: 'Leave / Off',
      yearlyOvertime: 'This Year Overtime',
      regularHoursLabel: 'Normal Working Hours',
      overtimeLabel: 'Overtime Hours',
      todayStatusLogged: 'Logged for today',
      todayStatusNotLogged: 'Not logged yet for today',
      logTodayBtn: "Log Today's Work",
      editTodayBtn: "Edit Today's Record",
      recentRecordsTitle: 'Recent Work Records',
      viewAllHistory: 'View Full History',
      emptyTitle: 'No work records recorded yet',
      emptyDesc:
        'Start recording your daily start time, finish time, Post Time, Tea Breaks, or leave days. All data is saved automatically on your device.',
      logFirstEntry: 'Log First Work Day',
      scheduleSummary: 'Active Schedule',
      methodActualShort: 'Actual Working Hours Method',
      methodFinishShort: 'Scheduled Finish Method',
    },
    entry: {
      newTitle: 'Daily Work Entry',
      editTitle: 'Edit Work Record',
      subtitle: 'Record shift times, Post Time, Tea Breaks, or Week-end / Leave days.',
      workDate: 'Work Date',
      actualStartTime: 'Actual Start Time',
      actualFinishTime: 'Actual Finish Time',
      crossesMidnight: 'Overnight shift (finishes next day)',
      crossesMidnightHint: 'Automatically enabled when finish time is earlier than start time.',
      duplicateDateNotice: 'A record already exists for this date.',
      loadExistingRecord: 'Load Existing Record',
      postTimeSection: 'Post Time (30 min)',
      postTimeDesc: 'Normally deducted as Unpaid. If NOT taken, the 30 minutes are added to Overtime.',
      postTimeTakenBtn: 'Post Time Taken (Unpaid)',
      postTimeNotTakenBtn: 'Post Time Not Taken (+30m OT)',
      postTimeNotTakenOtNote: 'Post Time was not taken on this shift — 30 minutes will be counted in Overtime and saved in Work Records.',
      recordPostTime: 'Post Time Taken',
      postTimeDate: 'Date of Post Time',
      postTimeStart: 'Post Time Start',
      postTimeEnd: 'Post Time End',
      postTimeDuration: 'Post Time Duration',
      postTimeCompleted: 'Mark Post Time as completed',
      useDefaultPostTime: 'Use Default 30m',
      teaBreaksSection: 'Tea Breaks (Paid)',
      teaBreaksDesc: 'Paid breaks — recorded in your logs without adding to or deducting from Overtime.',
      teaBreakCompleted: 'Mark Tea Break as completed',
      teaBreakTakenBtn: 'Tea Break Taken (Paid)',
      teaBreakNotTakenBtn: 'Tea Break Not Taken',
      teaBreakNotTakenNote: 'Tea Break was not taken — Paid work hours and Overtime remain unchanged, and status will be shown in records.',
      useDefaultTeaBreak: 'Use Default',
      addTeaBreak: 'Add Tea Break',
      breakStart: 'Break Start',
      breakEnd: 'Break End',
      breakDuration: 'Duration',
      breakNotes: 'Notes (optional)',
      breakNotesPlaceholder: 'e.g. Morning tea',
      removeBreak: 'Remove',
      noTeaBreaks: 'No Tea Breaks added for this day.',
      notesLabel: 'Notes (optional)',
      notesPlaceholder: 'Remarks about shift, overtime, or leave reason...',
      liveCalculationTitle: 'Live Time & Overtime Breakdown',
      totalElapsed: 'Total Elapsed Time',
      postTimeLabel: 'Post Time',
      teaBreaksTotal: 'Tea Breaks (Paid)',
      actualWorkingTime: 'Actual Working Time',
      regularWorkingHours: 'Regular Working Hours',
      overtimeHours: 'Overtime Hours',
      deductedAsUnpaid: 'Deducted (Unpaid)',
      addedToOvertime: 'Not taken · Added to Overtime',
      recordedSeparately: 'Paid · Not deducted from OT',
      paidNoDeduction: 'Paid · No OT/hours change',
      saveRecord: 'Save Work Record',
      updateRecord: 'Update Work Record',
      cancelEdit: 'Cancel Edit',
      resetForm: 'Reset',
      useDefaultTimes: 'Fill Default Schedule',
      validationDateRequired: 'Please enter a valid work date.',
      validationTimesRequired: 'Please enter valid start and finish times.',
      validationZeroDuration: 'Finish time must differ from start time unless overnight shift is checked.',
      validationPostTimeInvalid: 'Please enter valid Post Time start and end times.',
      validationBreakInvalid: 'Please enter valid start and end times for all Tea Breaks.',
      savedSuccess: 'Work record saved.',
      updatedSuccess: 'Work record updated.',
      oldDateSavedTitle: 'Past Date Entry Saved',
      oldDateNextQuestion: 'Do you want to go to the next day?',
      oldDateYesNextDay: 'Yes, Next Day',
      oldDateNoToday: 'No, Go to Today',
    },
    history: {
      title: 'Daily Work History',
      subtitle: 'Complete log of working days, Week-end / Leave days, Post Time, Tea Breaks, and overtime.',
      searchPlaceholder: 'Search by date, leave, or notes...',
      filterAll: 'All Records',
      filterOvertimeOnly: 'With Overtime',
      filterRegularOnly: 'No Overtime',
      filterLeavesOnly: 'Off / Leave',
      colDate: 'Date',
      colStartTime: 'Start Time',
      colFinishTime: 'Finish Time',
      colPostTime: 'Post Time',
      colTeaBreaks: 'Tea Break Details',
      colRegularHours: 'Regular Hours',
      colOvertime: 'Overtime',
      colTotalHours: 'Total Hours',
      colActions: 'Actions',
      viewBtn: 'View',
      editBtn: 'Edit',
      deleteBtn: 'Delete',
      notRecorded: 'Not taken',
      notTakenOtLabel: 'Not taken (+30m OT)',
      notTakenOtSuffix: '(+30m OT)',
      teaBreakTakenPaidLabel: 'Paid',
      teaBreakNotTakenLabel: 'Not taken',
      completed: 'Completed',
      pending: 'Pending',
      noBreaks: 'Not taken',
      emptyTitle: 'No matching work records',
      emptyDesc: 'Adjust your filter or log a daily work or leave record to see it listed here.',
      detailModalTitle: 'Daily Work Record Details',
      closeBtn: 'Close',
      confirmDeleteTitle: 'Delete Work Record',
      confirmDeleteMsg: 'Are you sure you want to delete the record for',
      confirmDeleteBtn: 'Delete Record',
      cancelBtn: 'Cancel',
      deletedSuccess: 'Work record deleted.',
      midnightBadge: 'Next day',
    },
    calendar: {
      title: 'Monthly Work Calendar',
      subtitle: 'Click any date to open it ready for + Log Work (or edit an existing entry).',
      prevMonth: 'Previous',
      nextMonth: 'Next',
      todayBtn: 'Today',
      legendWorkingOvertime: 'Working Day + Overtime',
      legendWorkingNormal: 'Working Day (No Overtime)',
      legendLeaveOrOff: 'Week-end / Leave',
      legendMissingRecord: 'Missing Record (Past Workday)',
      legendFutureOrOff: 'Unlogged / Upcoming',
      weekdaysShort: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      overtimeTag: 'OT',
      regularTag: 'Reg',
      missingTag: 'Missing',
      clickHint: 'Tap any date to log or edit that day.',
      monthViewBtn: 'Month',
      weekViewBtn: 'Week',
      weekTitle: 'Weekly Work Calendar',
      prevWeek: 'Previous week',
      nextWeek: 'Next week',
      weekSummaryTitle: 'Week Totals',
      tapToLogBtn: '+ Log Work / Leave',
      tapToEditBtn: 'Edit',
    },
    reports: {
      title: 'Overtime & Hours Reports',
      subtitle: 'Separate regular hours, overtime, and leave summary across daily, weekly, monthly, and yearly views.',
      dailyReport: 'Daily Report',
      weeklyReport: 'Weekly Report',
      monthlyReport: 'Monthly Report',
      yearlyReport: 'Yearly Report',
      startDate: 'From Date',
      endDate: 'To Date',
      presetThisWeek: 'This Week',
      presetThisMonth: 'This Month',
      presetThisYear: 'This Year',
      presetAllTime: 'All Time',
      exportFilteredCsv: 'Export Report CSV',
      summaryWorkingDays: 'Working Days',
      summaryLeaveDays: 'Off / Leave Days',
      summaryRegularHours: 'Regular Hours',
      summaryOvertimeHours: 'Overtime Hours',
      summaryTotalWorking: 'Total Working Hours',
      summaryPostTime: 'Post Time Taken',
      summaryTeaBreaks: 'Tea Breaks (Paid)',
      periodColumn: 'Period',
      daysColumn: 'Work Days',
      regularColumn: 'Regular Hours',
      overtimeColumn: 'Overtime',
      totalColumn: 'Total Working',
      monthlyOvertimeNotice: 'Monthly overtime totals are displayed in exact hours and minutes.',
      noDataInRange: 'No work records fall inside the selected date range.',
    },
    settings: {
      title: 'Settings & Data Management',
      subtitle: 'Configure company details, schedule rules, appearance, language, and encrypted backups.',
      scheduleSection: 'Default Work Schedule',
      scheduleNote:
        'Updating your schedule preserves all existing saved records without deleting or overwriting historical data.',
      regularStartTime: 'Regular Start Time',
      regularFinishTime: 'Regular Finish Time',
      scheduledDuration: 'Total Scheduled Duration',
      regularWorkingAllowance: 'Regular Working Hours Allowance (minutes)',
      regularPostStartTime: 'Regular Start Post Time',
      regularPostFinishTime: 'Regular Finish Post Time',
      regularPostDuration: 'Post Time Duration',
      defaultPostTimeMins: 'Default Post Time (minutes)',
      regularTeaBreakStartTime: 'Regular Start Tea Break',
      regularTeaBreakFinishTime: 'Regular Finish Tea Break',
      regularTeaBreakDuration: 'Tea Break Duration',
      overtimeMethodSection: 'Overtime Calculation Method',
      methodActualTitle: 'Method A: Actual Working Hours',
      methodActualDesc:
        'Calculates actual working time after deducting taken Post Time (unpaid). Tea Breaks are Paid and do not change Overtime. Overtime = Actual Working Hours - Regular Working Hours.',
      methodFinishTitle: 'Method B: Scheduled Finish Time',
      methodFinishDesc:
        'Calculates overtime beyond configured regular finishing time, plus untaken Post Time (30m) when skipped.',
      breakRulesSection: 'Post Time & Tea Break Rules',
      postTimeUnpaidLabel: 'Deduct Post Time when taken (Unpaid)',
      postTimeUnpaidDesc:
        'When taken, 30m Post Time is deducted. When NOT taken, those 30 minutes count toward Overtime.',
      teaBreaksUnpaidLabel: 'Deduct Tea Breaks from working hours (Unpaid)',
      teaBreaksUnpaidDesc:
        'Off by default (Paid — does not add to or deduct from Overtime). Enable only if Tea Breaks become unpaid.',
      appearanceSection: 'Appearance & Language',
      themeLabel: 'Color Theme',
      themeGray: 'Gray Mode',
      themeDark: 'Dark Mode',
      themeDarkGreen: 'Dark Green Mode',
      themeDarkBlue: 'Dark Blue Mode',
      languageLabel: 'Language',
      timeFormatLabel: 'Time Display Format',
      format12h: '12-Hour (04:00 AM)',
      format24h: '24-Hour (04:00)',
      saveSettingsBtn: 'Save Settings',
      resetScheduleBtn: 'Reset Default Schedule',
      settingsSavedSuccess: 'Settings saved. Existing records preserved.',
      dataManagementSection: 'Backup, Restore & Export',
      dataManagementDesc:
        'Data is saved automatically in browser local storage. Create regular encrypted or JSON backups for safekeeping.',
      encryptedBackupTitle: 'Encrypted Backup & Restore (AES-256-GCM)',
      encryptedBackupDesc:
        'Protect your work history with a password before saving or transferring your backup file.',
      passwordLabel: 'Backup Password',
      confirmPasswordLabel: 'Confirm Password',
      passwordMinLength: 'Password must be at least 6 characters.',
      passwordMismatch: 'Passwords do not match.',
      downloadEncryptedBtn: 'Download Encrypted Backup',
      restoreEncryptedBtn: 'Select Encrypted Backup File',
      enterDecryptPassword: 'Enter Backup Password to Decrypt',
      decryptAndPreviewBtn: 'Decrypt & Validate',
      decryptError: 'Incorrect password or invalid encrypted backup file.',
      jsonBackupTitle: 'Standard JSON Backup & CSV Export',
      jsonBackupDesc: 'Export unencrypted JSON for archiving or Excel-compatible CSV spreadsheets.',
      downloadJsonBtn: 'JSON Backup',
      restoreJsonBtn: 'JSON Restore',
      exportCsvBtn: 'CSV Export (Excel)',
      standaloneHtmlTitle: 'Offline Standalone HTML File',
      standaloneHtmlDesc:
        `Download the single standalone HTML file (${STANDALONE_HTML_FILENAME}) to run offline on PC or Android.`,
      downloadStandaloneBtn: `Download ${STANDALONE_HTML_FILENAME}`,
      restorePreviewTitle: 'Validated Backup Ready to Restore',
      restorePreviewInfo: 'records found in backup file',
      restoreModeMerge: 'Merge with Existing (Keep & Update by Date)',
      restoreModeReplace: 'Replace All Current Data',
      confirmRestoreBtn: 'Confirm Restore',
      restoreSuccess: 'Backup restored successfully.',
      invalidBackupFile: 'Invalid or corrupted backup file. No existing data was changed.',
    },
    appInfo: {
      sectionTitle: 'App Information & Version',
      sectionDesc: 'Build version, local storage metrics, and PWA Auto-Update status.',
      appNameLabel: 'Application Name',
      versionLabel: 'App Version',
      schemaLabel: 'Data Schema',
      totalRecordsLabel: 'Saved Records',
      storageUsedLabel: 'Local Storage Used',
      pwaStatusLabel: 'PWA Auto-Update Status',
      statusReady: 'Active · Offline Ready (Auto-Update On)',
      statusChecking: 'Checking for updates...',
      statusUpdateAvailable: 'New update found — installing...',
      statusUpdated: 'Updated to latest version',
      statusUnsupported: 'Browser mode (Local HTML / Preview)',
      lastCheckedLabel: 'Last checked',
      checkUpdatesBtn: 'Check for Updates',
      installedModeLabel: 'Installed App (Standalone)',
      browserModeLabel: 'Browser Mode',
      compatibilityLabel: 'Supported Platforms',
      compatibilityValue: 'PC, Android & iOS PWA · Offline Ready',
    },
    pwa: {
      installAppBtn: 'Install App',
      installIOSBtn: 'Install on iOS',
      iosGuideTitle: 'Install MyWork Time on iPhone / iPad',
      iosGuideSteps: '1. Tap the Share button in Safari toolbar. 2. Scroll down and tap Add to Home Screen.',
      offlineBanner: 'Offline Mode — Saved data is active.',
      installSectionTitle: 'Install App on Mobile & PC',
      installSectionDesc: 'Install MyWork Time for full-screen offline access on Android, iOS, or Windows/Mac.',
      manualInstallHint: 'If the prompt does not appear automatically: in Android Chrome tap Menu (⋮) → Install app; in PC Chrome/Edge click the Install icon in the address bar.',
    },
    auth: {
      headerSignInBtn: 'Sign In',
      headerSyncing: 'Syncing...',
      headerSynced: 'Synced',
      headerVerifyNeeded: 'Verify Email',
      modalTitle: 'Account & Cloud Sync',
      modalSubtitle: 'Sign in with Email or Google on both PC and Mobile to sync your work records automatically for free.',
      signInTab: 'Email Sign In',
      createAccountTab: 'Create Account',
      emailLabel: 'Email Address',
      emailPlaceholder: 'you@example.com',
      passwordLabel: 'Password',
      passwordPlaceholder: 'At least 6 characters',
      displayNameLabel: 'Name (optional)',
      displayNamePlaceholder: 'e.g. Karthik',
      signInBtn: 'Sign In with Email',
      createAccountBtn: 'Create Free Account',
      forgotPasswordBtn: 'Forgot password?',
      resetEmailSent: 'Password reset link sent to your email.',
      orDivider: 'OR',
      googleSignInBtn: 'Continue with Google',
      verifyEmailTitle: 'Verify Your Email to Enable Cloud Sync',
      verifyEmailDesc: 'We sent a verification link to your email address (check Inbox & Spam). Click that link, then tap Refresh below to start syncing across PC & Mobile.',
      refreshVerifyBtn: "I've Verified — Refresh Sync",
      resendVerifyBtn: 'Resend Verification Email',
      verifySentNotice: 'Verification email sent again.',
      notVerifiedYet: 'Email is not verified yet. Please click the link in your email first.',
      signedInTitle: 'Cloud Sync Active (Free)',
      accountEmailLabel: 'Signed-in Email',
      syncStatusLabel: 'Sync Status',
      syncedRecordsLabel: 'Cloud Records',
      lastSyncedLabel: 'Last Synced',
      syncNowBtn: 'Sync Local Data Now',
      signOutBtn: 'Sign Out',
      signedOutSuccess: 'Signed out. Local data remains saved on this device.',
      signedInSuccess: 'Signed in. PC & Mobile sync active.',
      accountCreatedSuccess: 'Account created. Please check your email to verify.',
      syncCompleteNotice: 'Cloud sync completed.',
      quotaExceededMsg: 'Daily free cloud sync quota reached. It resets tomorrow; your changes remain safely saved locally.',
      emailNotEnabledHint: 'Email/Password sign-in must be enabled in Firebase Console (Authentication → Sign-in method → Email/Password), or use Continue with Google.',
      invalidCredentialsErr: 'Invalid email or password. Please check and try again.',
      emailInUseErr: 'An account already exists for this email. Try Sign In instead.',
      weakPasswordErr: 'Password should be at least 6 characters.',
      genericAuthErr: 'Sign-in could not be completed. Please try again.',
      settingsSectionTitle: 'Cloud Account & PC–Mobile Sync (Free)',
      settingsSectionDesc: 'Sign in with Email & Password or Google on your PC and phone to keep records, company details, and schedule synchronized in real time.',
      manageAccountBtn: 'Manage Account & Sync',
      freePlanNote: 'Free cloud sync · Also works offline with automatic sync when back online.',
    },
    pinLock: {
      sectionTitle: 'Screen PIN Lock (4-Digit)',
      sectionDesc: 'Protect your work logs and overtime details with a 4-digit PIN when opening the app.',
      statusEnabled: 'PIN Lock Active',
      statusDisabled: 'PIN Lock Off',
      newPinLabel: 'New 4-Digit PIN',
      confirmPinLabel: 'Confirm 4-Digit PIN',
      currentPinLabel: 'Current 4-Digit PIN',
      pinPlaceholder: '••••',
      setPinBtn: 'Enable 4-Digit PIN',
      changePinBtn: 'Update PIN',
      disablePinBtn: 'Turn Off PIN Lock',
      lockNowBtn: 'Lock Screen',
      lockOnBackgroundLabel: 'Auto-lock when switching apps',
      lockOnBackgroundDesc: 'Automatically lock screen if the app stays in the background for over 15 seconds.',
      pinFormatError: 'Please enter exactly 4 numeric digits (0-9).',
      pinMismatchError: 'PIN numbers do not match.',
      wrongPinError: 'Incorrect 4-digit PIN. Please try again.',
      pinSavedSuccess: '4-Digit Screen PIN Lock enabled.',
      pinDisabledSuccess: 'Screen PIN Lock turned off.',
      lockScreenTitle: 'Enter 4-Digit PIN',
      lockScreenSubtitle: 'Unlock MyWork Time to view your records',
      clearBtn: 'Clear',
      forgotPinBtn: 'Forgot PIN?',
      forgotPinTitle: 'Reset Screen PIN Lock?',
      forgotPinDesc: 'This removes your local 4-digit PIN and signs out of Cloud Sync on this device. Your cloud data stays safe.',
      confirmResetPinBtn: 'Reset PIN',
      pinResetDone: 'PIN Lock cleared. Please sign in again to resume cloud sync.',
    },
  },
  ta: {
    appName: 'MyWork Time',
    nav: {
      dashboard: 'Dashboard',
      calendar: 'Calendar',
      entry: 'Daily Entry',
      history: 'History',
      reports: 'Reports',
      settings: 'Settings',
      logWork: 'Log Work',
      more: 'More',
      collapseMenu: 'ஐகான் மெனு',
      expandMenu: 'முழு மெனு',
    },
    units: {
      h: 'h',
      m: 'm',
      hours: 'hours',
      minutes: 'mins',
      days: 'days',
      breaks: 'breaks',
    },
    dayTypes: {
      label: 'Day Type',
      work: 'Work Day',
      weekly_off: 'Week-end',
      sick_leave: 'Sick Leave',
      personal_leave: 'Personal / Other Leave',
      offShort: 'Week-end',
      sickShort: 'Sick Leave',
      leaveShort: 'Leave',
      leaveSummaryNotice: 'இது Week-end / Leave ஆக Work Records-ல் Save ஆகும் (0h Work & 0h OT).',
    },
    company: {
      sectionTitle: 'Company & Workplace Details',
      sectionDesc: 'Company Name & Location எல்லா Pages, Work Records மற்றும் Reports-லும் காட்டப்படும்.',
      nameLabel: 'Company Name',
      namePlaceholder: 'உதா. Ansamble',
      locationLabel: 'Location / City',
      locationPlaceholder: 'உதா. Arpajon',
      workplacePrefix: 'Workplace',
      notConfiguredHint: 'Settings-ல் Company Name & Location Set பண்ணுங்க',
    },
    dashboard: {
      title: 'Work Time & Overtime Summary',
      subtitle: 'Daily Work Hours, Post Time, Tea Breaks, Leave & Overtime கணக்கு.',
      todaysWorkHours: 'Today Work Hours',
      todaysOvertime: 'Today Overtime (OT)',
      thisWeekOvertime: 'This Week Overtime',
      thisMonthOvertime: 'This Month Overtime',
      totalAccumulatedOvertime: 'Total Accumulated Overtime',
      workingDays: 'Working Days',
      leaveDaysCount: 'Off / Leave Days',
      yearlyOvertime: 'This Year Overtime',
      regularHoursLabel: 'Regular Hours',
      overtimeLabel: 'Overtime (OT)',
      todayStatusLogged: 'Today Entry போட்டாச்சு',
      todayStatusNotLogged: 'Today Entry இன்னும் போடல',
      logTodayBtn: 'Log Today Work',
      editTodayBtn: 'Edit Today Entry',
      recentRecordsTitle: 'Recent Work Records',
      viewAllHistory: 'View All History',
      emptyTitle: 'Work Records எதுவும் இல்ல',
      emptyDesc:
        'Daily Start Time, Finish Time, Post Time, Tea Breaks அல்லது Leave Entry போடுங்க. Data ஆட்டோமேட்டிக்கா Save ஆகும்.',
      logFirstEntry: 'First Work Day Entry போடுங்க',
      scheduleSummary: 'Active Schedule',
      methodActualShort: 'Actual Working Hours Method',
      methodFinishShort: 'Scheduled Finish Time Method',
    },
    entry: {
      newTitle: 'Daily Work Entry',
      editTitle: 'Edit Work Record',
      subtitle: 'Work Time, Post Time, Tea Breaks அல்லது Week-end / Leave Entry போடுங்க.',
      workDate: 'Work Date',
      actualStartTime: 'Actual Start Time',
      actualFinishTime: 'Actual Finish Time',
      crossesMidnight: 'Night Shift (Next Day Finish)',
      crossesMidnightHint: 'Finish Time, Start Time-ஐ விட கம்மியா இருந்தா Auto-வா On ஆகும்.',
      duplicateDateNotice: 'இந்த Date-க்கு ஏற்கனவே ஒரு Record இருக்கு.',
      loadExistingRecord: 'அந்த Record-ஐ Load பண்ணு',
      postTimeSection: 'Post Time (30 mins)',
      postTimeDesc: 'வழக்கமா Work Time-ல இருந்து கழிக்கப்படும் (Unpaid). எடுக்கவில்லை என்றால் 30 mins Overtime-ல் சேரும்.',
      postTimeTakenBtn: 'Post Time எடுத்தேன் (Unpaid)',
      postTimeNotTakenBtn: 'Post Time எடுக்கவில்லை (+30m OT)',
      postTimeNotTakenOtNote: 'Post Time எடுக்கவில்லை — அந்த 30 mins Overtime-ல் சேர்த்து Work Records-ல் Save ஆகும்.',
      recordPostTime: 'Post Time எடுத்தாச்சு',
      postTimeDate: 'Post Time Date',
      postTimeStart: 'Post Time Start',
      postTimeEnd: 'Post Time Finish',
      postTimeDuration: 'Post Time Duration',
      postTimeCompleted: 'Post Time Completed டிக் பண்ணு',
      useDefaultPostTime: 'Default 30m',
      teaBreaksSection: 'Tea Breaks (Paid)',
      teaBreaksDesc: 'இது Paid Break — Work Hours அல்லது OT-ல் சேர்க்கவோ கழிக்கவோ படாது; List-ல் மட்டும் தெரியும்.',
      teaBreakCompleted: 'Tea Break Completed டிக் பண்ணு',
      teaBreakTakenBtn: 'Tea Break எடுத்தேன் (Paid)',
      teaBreakNotTakenBtn: 'Tea Break எடுக்கவில்லை',
      teaBreakNotTakenNote: 'Tea Break எடுக்கவில்லை — இது Paid தான், OT-ல் சேர்க்கவோ நீக்கவோ படாது; ஆனால் List-ல் தெரியும்.',
      useDefaultTeaBreak: 'Default Time',
      addTeaBreak: 'Add Tea Break',
      breakStart: 'Start',
      breakEnd: 'Finish',
      breakDuration: 'Duration',
      breakNotes: 'Notes (Optional)',
      breakNotesPlaceholder: 'உதா. Morning Tea',
      removeBreak: 'Remove',
      noTeaBreaks: 'Tea Breaks எதுவும் Add பண்ணல.',
      notesLabel: 'Notes (Optional)',
      notesPlaceholder: 'Work, Overtime அல்லது Leave காரணம் எழுதலாம்...',
      liveCalculationTitle: 'Live Time & OT Calculation',
      totalElapsed: 'Total Elapsed Time',
      postTimeLabel: 'Post Time',
      teaBreaksTotal: 'Tea Breaks (Paid)',
      actualWorkingTime: 'Actual Working Time',
      regularWorkingHours: 'Regular Hours',
      overtimeHours: 'Overtime (OT)',
      deductedAsUnpaid: 'கழிக்கப்பட்டது (Unpaid)',
      addedToOvertime: 'எடுக்கவில்லை · OT-ல் சேர்ப்பு',
      recordedSeparately: 'Paid · OT மாற்றம் இல்ல',
      paidNoDeduction: 'Paid · OT-ல் சேர்க்க/கழிக்காது',
      saveRecord: 'Save Record',
      updateRecord: 'Update Record',
      cancelEdit: 'Cancel',
      resetForm: 'Reset',
      useDefaultTimes: 'Fill Default Time',
      validationDateRequired: 'சரியான Work Date கொடுங்க.',
      validationTimesRequired: 'சரியான Start மற்றும் Finish Time கொடுங்க.',
      validationZeroDuration: '24h Shift இல்லன்னா Finish Time, Start Time-ஐ விட வேறயா இருக்கணும்.',
      validationPostTimeInvalid: 'சரியான Post Time நேரங்களை கொடுங்க.',
      validationBreakInvalid: 'எல்லா Tea Breaks-க்கும் சரியான Time கொடுங்க.',
      savedSuccess: 'Work Record Save ஆயிடுச்சு.',
      updatedSuccess: 'Work Record Update ஆயிடுச்சு.',
      oldDateSavedTitle: 'Old Date Entry Saved',
      oldDateNextQuestion: 'Next Day போகணுமா?',
      oldDateYesNextDay: 'Yes, Next Day',
      oldDateNoToday: 'No, Go to Today',
    },
    history: {
      title: 'Daily Work History',
      subtitle: 'எல்லா Work Days, Week-end / Leave, Post Time, Tea Breaks & Overtime Records.',
      searchPlaceholder: 'Date (DD-MM-YYYY), Leave அல்லது Notes Search பண்ணுங்க...',
      filterAll: 'All Records',
      filterOvertimeOnly: 'With OT',
      filterRegularOnly: 'No OT',
      filterLeavesOnly: 'Off / Leave',
      colDate: 'Date',
      colStartTime: 'Start',
      colFinishTime: 'Finish',
      colPostTime: 'Post Time',
      colTeaBreaks: 'Tea Break Details',
      colRegularHours: 'Regular Hours',
      colOvertime: 'Overtime (OT)',
      colTotalHours: 'Total Hours',
      colActions: 'Actions',
      viewBtn: 'View',
      editBtn: 'Edit',
      deleteBtn: 'Delete',
      notRecorded: 'எடுக்கவில்லை',
      notTakenOtLabel: 'எடுக்கவில்லை (+30m OT)',
      notTakenOtSuffix: '(+30m OT)',
      teaBreakTakenPaidLabel: 'Paid',
      teaBreakNotTakenLabel: 'எடுக்கவில்லை',
      completed: 'Completed',
      pending: 'Pending',
      noBreaks: 'எடுக்கவில்லை',
      emptyTitle: 'Matching Records எதுவும் இல்ல',
      emptyDesc: 'Filter-ஐ மாத்துங்க அல்லது புது Work / Leave Entry போடுங்க.',
      detailModalTitle: 'Work Record Details',
      closeBtn: 'Close',
      confirmDeleteTitle: 'Delete Work Record',
      confirmDeleteMsg: 'இந்த Date-க்கான Record-ஐ நிச்சயமா Delete பண்ணணுமா:',
      confirmDeleteBtn: 'Delete',
      cancelBtn: 'Cancel',
      deletedSuccess: 'Work Record Delete ஆயிடுச்சு.',
      midnightBadge: 'Next Day',
    },
    calendar: {
      title: 'Monthly Work Calendar',
      subtitle: 'எந்த Date-ஐ கிளிக் பண்ணாலும் அந்த நாள் "+ Log Work" Entry ஓப்பன் ஆகும்.',
      prevMonth: 'Prev',
      nextMonth: 'Next',
      todayBtn: 'Today',
      legendWorkingOvertime: 'Work Day + OT',
      legendWorkingNormal: 'Work Day (No OT)',
      legendLeaveOrOff: 'Week-end / Leave',
      legendMissingRecord: 'Missing Record',
      legendFutureOrOff: 'No Entry / Upcoming',
      weekdaysShort: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      overtimeTag: 'OT',
      regularTag: 'Reg',
      missingTag: 'Missing',
      clickHint: 'Entry போட அல்லது Edit பண்ண எந்த Date-ஐயும் கிளிக் பண்ணுங்க.',
      monthViewBtn: 'Month',
      weekViewBtn: 'Week',
      weekTitle: 'Weekly Work Calendar',
      prevWeek: 'Prev Week',
      nextWeek: 'Next Week',
      weekSummaryTitle: 'Week Summary',
      tapToLogBtn: '+ Log Work / Leave',
      tapToEditBtn: 'Edit',
    },
    reports: {
      title: 'Overtime & Work Reports',
      subtitle: 'Daily, Weekly, Monthly மற்றும் Yearly Work & Overtime Summary.',
      dailyReport: 'Daily Report',
      weeklyReport: 'Weekly Report',
      monthlyReport: 'Monthly Report',
      yearlyReport: 'Yearly Report',
      startDate: 'Start Date',
      endDate: 'End Date',
      presetThisWeek: 'This Week',
      presetThisMonth: 'This Month',
      presetThisYear: 'This Year',
      presetAllTime: 'All Time',
      exportFilteredCsv: 'Export CSV',
      summaryWorkingDays: 'Working Days',
      summaryLeaveDays: 'Off / Leave',
      summaryRegularHours: 'Regular Hours',
      summaryOvertimeHours: 'Overtime (OT)',
      summaryTotalWorking: 'Total Working',
      summaryPostTime: 'Post Time Taken',
      summaryTeaBreaks: 'Tea Breaks (Paid)',
      periodColumn: 'Period',
      daysColumn: 'Days',
      regularColumn: 'Regular Hours',
      overtimeColumn: 'Overtime (OT)',
      totalColumn: 'Total Hours',
      monthlyOvertimeNotice: 'Monthly Overtime சரியான Hours & Minutes-ல் காட்டப்படும்.',
      noDataInRange: 'Select பண்ண Dates-ல் Records எதுவும் இல்ல.',
    },
    settings: {
      title: 'Settings & Data Backup',
      subtitle: 'Company Details, Work Schedule, Theme, Language & Encrypted Backup.',
      scheduleSection: 'Default Work Schedule',
      scheduleNote:
        'Schedule-ஐ மாற்றினால் பழைய Saved Records எதுவும் மாறாது.',
      regularStartTime: 'Regular Start Time',
      regularFinishTime: 'Regular Finish Time',
      scheduledDuration: 'Total Scheduled Duration',
      regularWorkingAllowance: 'Regular Working Allowance (mins)',
      regularPostStartTime: 'Regular Start Post Time',
      regularPostFinishTime: 'Regular Finish Post Time',
      regularPostDuration: 'Post Time Duration',
      defaultPostTimeMins: 'Default Post Time (mins)',
      regularTeaBreakStartTime: 'Regular Start Tea Break',
      regularTeaBreakFinishTime: 'Regular Finish Tea Break',
      regularTeaBreakDuration: 'Tea Break Duration',
      overtimeMethodSection: 'Overtime Calculation Method',
      methodActualTitle: 'Method A: Actual Working Hours',
      methodActualDesc:
        'எடுத்த Post Time (Unpaid) கழித்த பிறகு Regular Hours-க்கு மேல உள்ள நேரம் OT ஆகும். Tea Breaks Paid ஆகும்.',
      methodFinishTitle: 'Method B: Scheduled Finish Time',
      methodFinishDesc:
        'Regular Finish Time-க்கு அப்புறம் வேலை செய்த நேரமும், Post Time எடுக்காத 30m-ம் OT-ஆக கணக்கிடும்.',
      breakRulesSection: 'Post Time & Tea Break Rules',
      postTimeUnpaidLabel: 'Post Time எடுத்தால் Work Time-ல் கழிக்கப்படும் (Unpaid)',
      postTimeUnpaidDesc: 'எடுக்கவில்லை என்றால் அந்த 30 mins Overtime-ல் சேர்க்கப்படும்.',
      teaBreaksUnpaidLabel: 'Tea Breaks-ஐ Work Time-ல் கழிக்கவும் (Unpaid)',
      teaBreaksUnpaidDesc: 'Default-ஆக Paid (OT-ல் சேர்க்கவோ நீக்கவோ படாது). Unpaid-ஆக மாத்தணும்னா மட்டும் Select பண்ணுங்க.',
      appearanceSection: 'Theme & Language',
      themeLabel: 'Color Theme',
      themeGray: 'Gray Mode',
      themeDark: 'Dark Mode',
      themeDarkGreen: 'Dark Green Mode',
      themeDarkBlue: 'Dark Blue Mode',
      languageLabel: 'Language',
      timeFormatLabel: 'Time Format',
      format12h: '12-Hour (04:00 AM)',
      format24h: '24-Hour (04:00)',
      saveSettingsBtn: 'Save Settings',
      resetScheduleBtn: 'Reset Default',
      settingsSavedSuccess: 'Settings Save ஆயிடுச்சு. பழைய Records பாதுகாப்பா இருக்கு.',
      dataManagementSection: 'Backup, Restore & Export',
      dataManagementDesc: 'Device-ல் Data ஆட்டோமேட்டிக்கா Save ஆகும். பாதுகாப்புக்கு Encrypted அல்லது JSON Backup எடுத்து வச்சுக்கோங்க.',
      encryptedBackupTitle: 'Encrypted Backup & Restore (AES-256-GCM)',
      encryptedBackupDesc: 'Password போட்டு உங்க Work History-ஐ பாதுகாப்பா Backup அல்லது Restore பண்ணுங்க.',
      passwordLabel: 'Password',
      confirmPasswordLabel: 'Confirm Password',
      passwordMinLength: 'Password குறைந்தது 6 எழுத்துகள் இருக்கணும்.',
      passwordMismatch: 'Passwords Match ஆகல.',
      downloadEncryptedBtn: 'Download Encrypted Backup',
      restoreEncryptedBtn: 'Select Encrypted File',
      enterDecryptPassword: 'Decrypt பண்ண Password போடுங்க',
      decryptAndPreviewBtn: 'Decrypt & Check',
      decryptError: 'தவறான Password அல்லது தவறான Backup File.',
      jsonBackupTitle: 'Normal JSON Backup & CSV Export',
      jsonBackupDesc: 'JSON Backup அல்லது Excel CSV File-ஆக Download பண்ணுங்க.',
      downloadJsonBtn: 'JSON Backup',
      restoreJsonBtn: 'JSON Restore',
      exportCsvBtn: 'Export CSV (Excel)',
      standaloneHtmlTitle: 'Offline Standalone HTML File',
      standaloneHtmlDesc: 'Internet இல்லாம PC மற்றும் Android-ல் Run பண்ண Single HTML File-ஐ Download பண்ணுங்க.',
      downloadStandaloneBtn: `Download ${STANDALONE_HTML_FILENAME}`,
      restorePreviewTitle: 'Backup File Ready to Restore',
      restorePreviewInfo: 'Records File-ல் இருக்கு',
      restoreModeMerge: 'பழைய Data-வோட Merge பண்ணு (Date வாரியா Update)',
      restoreModeReplace: 'எல்லா பழைய Data-வையும் மாற்று (Replace All)',
      confirmRestoreBtn: 'Confirm Restore',
      restoreSuccess: 'Backup வெற்றிகரமா Restore ஆயிடுச்சு.',
      invalidBackupFile: 'தவறான Backup File. எந்த Data-வும் மாறல.',
    },
    appInfo: {
      sectionTitle: 'App Info & Version',
      sectionDesc: 'App Version, Storage Size மற்றும் PWA Auto-Update Status.',
      appNameLabel: 'App Name',
      versionLabel: 'Version',
      schemaLabel: 'Data Schema',
      totalRecordsLabel: 'Saved Records',
      storageUsedLabel: 'Storage Used',
      pwaStatusLabel: 'PWA Auto-Update Status',
      statusReady: 'Active · Offline Ready (Auto-Update On)',
      statusChecking: 'Updates Check பண்ணுது...',
      statusUpdateAvailable: 'New Version கிடைச்சிருக்கு — Update ஆகுது...',
      statusUpdated: 'Latest Version-க்கு Update ஆயிடுச்சு',
      statusUnsupported: 'Browser Mode (Preview / Local)',
      lastCheckedLabel: 'Last Checked',
      checkUpdatesBtn: 'Check for Updates',
      installedModeLabel: 'Installed App (Standalone)',
      browserModeLabel: 'Browser Mode',
      compatibilityLabel: 'Supported Devices',
      compatibilityValue: 'PC, Android & iOS PWA · Offline Ready',
    },
    pwa: {
      installAppBtn: 'Install App',
      installIOSBtn: 'Install on iOS',
      iosGuideTitle: 'iPhone / iPad-ல் MyWork Time Install பண்ண',
      iosGuideSteps: '1. Safari கீழ உள்ள Share பட்டனை கிளிக் பண்ணுங்க. 2. கீழ Scroll பண்ணி Add to Home Screen கிளிக் பண்ணுங்க.',
      offlineBanner: 'Offline Mode — Saved Data Work ஆகுது.',
      installSectionTitle: 'Mobile & PC-ல் App Install பண்ணுங்க (PWA)',
      installSectionDesc: 'Internet இல்லாம Full-Screen App-ஆக Run பண்ண Install பண்ணுங்க.',
      manualInstallHint: 'Auto Install காட்டலன்னா: Android Chrome-ல் Menu (⋮) → Install app கிளிக் பண்ணுங்க; PC Chrome/Edge-ல் Address bar-ல் உள்ள Install icon கிளிக் பண்ணுங்க.',
    },
    auth: {
      headerSignInBtn: 'Login',
      headerSyncing: 'Syncing...',
      headerSynced: 'Synced',
      headerVerifyNeeded: 'Verify Email',
      modalTitle: 'Email Login & Cloud Sync',
      modalSubtitle: 'PC & Mobile-ல் ஒரே Email-ல் Login பண்ணுங்க — உங்க Work Records எல்லாம் Free-ஆ Auto Sync ஆகும்.',
      signInTab: 'Email Login',
      createAccountTab: 'New Account',
      emailLabel: 'Email Address',
      emailPlaceholder: 'you@example.com',
      passwordLabel: 'Password',
      passwordPlaceholder: 'குறைந்தது 6 எழுத்துகள்',
      displayNameLabel: 'Name (Optional)',
      displayNamePlaceholder: 'உதா. Karthik',
      signInBtn: 'Login with Email',
      createAccountBtn: 'Create Free Account',
      forgotPasswordBtn: 'Forgot Password?',
      resetEmailSent: 'Password Reset Link உங்க Email-க்கு அனுப்பியாச்சு.',
      orDivider: 'OR',
      googleSignInBtn: 'Continue with Google',
      verifyEmailTitle: 'Cloud Sync Start ஆக Email-ஐ Verify பண்ணுங்க',
      verifyEmailDesc: 'உங்க Email Inbox-க்கு (Spam Folder-உம் செக் பண்ணுங்க) Verification Link அனுப்பியிருக்கோம். அந்த Link-ஐ கிளிக் பண்ணிட்டு கீழ Refresh பட்டனை தட்டுங்க.',
      refreshVerifyBtn: "Verify பண்ணிட்டேன் — Refresh Sync",
      resendVerifyBtn: 'Verification Email மறுபடி அனுப்பு',
      verifySentNotice: 'Verification Email மறுபடி அனுப்பியாச்சு.',
      notVerifiedYet: 'Email இன்னும் Verify ஆகவில்லை. முதல்ல Email-ல் வந்த Link-ஐ கிளிக் பண்ணுங்க.',
      signedInTitle: 'Cloud Sync Active (Free)',
      accountEmailLabel: 'Login Email',
      syncStatusLabel: 'Sync Status',
      syncedRecordsLabel: 'Cloud Records',
      lastSyncedLabel: 'Last Synced',
      syncNowBtn: 'Sync Now',
      signOutBtn: 'Logout',
      signedOutSuccess: 'Logout ஆயிடுச்சு. உங்க Device-ல் Data பாதுகாப்பா இருக்கு.',
      signedInSuccess: 'Login ஆயிடுச்சு. PC & Mobile Sync Active.',
      accountCreatedSuccess: 'Account Create ஆயிடுச்சு. உங்க Email-ஐ செக் பண்ணி Verify பண்ணுங்க.',
      syncCompleteNotice: 'Cloud Sync முடிஞ்சுடுச்சு.',
      quotaExceededMsg: 'இன்றைய Free Cloud Quota முடிஞ்சுடுச்சு. நாளைக்கு Reset ஆகும்; உங்க Data Local-ல் பாதுகாப்பா Save ஆயிருக்கும்.',
      emailNotEnabledHint: 'Email/Password Login Enable ஆகலன்னா Firebase Console-ல் Authentication → Sign-in method → Email/Password On பண்ணுங்க, அல்லது Google Login Use பண்ணுங்க.',
      invalidCredentialsErr: 'Email அல்லது Password தவறு. சரிபார்க்கவும்.',
      emailInUseErr: 'இந்த Email-ல் ஏற்கனவே Account இருக்கு. Email Login Tab-ல் Login பண்ணுங்க.',
      weakPasswordErr: 'Password குறைந்தது 6 எழுத்துகள் இருக்கணும்.',
      genericAuthErr: 'Login செய்ய முடியல. மீண்டும் Try பண்ணுங்க.',
      settingsSectionTitle: 'Email Account & PC–Mobile Sync (Free)',
      settingsSectionDesc: 'PC மற்றும் Mobile-ல் ஒரே Email / Google Account-ல் Login பண்ணி Work Records & Settings-ஐ Real-Time-ல் Free-ஆ Sync பண்ணலாம்.',
      manageAccountBtn: 'Account & Sync Manage பண்ணு',
      freePlanNote: 'Free Cloud Sync · Internet இல்லாதப்போ Local-ல் Save ஆகி, Online வந்தவுடன் Auto Sync ஆகும்.',
    },
    pinLock: {
      sectionTitle: 'Screen PIN Lock (4-Digit)',
      sectionDesc: 'App Open பண்ணும்போது உங்க Work Records பாதுகாப்பா இருக்க 4-Digit PIN Lock Set பண்ணுங்க.',
      statusEnabled: 'PIN Lock Active',
      statusDisabled: 'PIN Lock Off',
      newPinLabel: 'New 4-Digit PIN',
      confirmPinLabel: 'Confirm 4-Digit PIN',
      currentPinLabel: 'Current 4-Digit PIN',
      pinPlaceholder: '••••',
      setPinBtn: 'Set 4-Digit PIN',
      changePinBtn: 'Change PIN',
      disablePinBtn: 'Turn Off PIN',
      lockNowBtn: 'Lock Screen',
      lockOnBackgroundLabel: 'App-ஐ விட்டு வெளியே போனா Auto Lock',
      lockOnBackgroundDesc: '15 Seconds-க்கு மேல Background-ல் இருந்தா ஆட்டோமேட்டிக்கா Screen Lock ஆகும்.',
      pinFormatError: 'சரியா 4 நம்பர்கள் (0-9) மட்டும் கொடுங்க.',
      pinMismatchError: 'ரெண்டு PIN நம்பரும் Match ஆகல.',
      wrongPinError: 'தவறான 4-Digit PIN. மீண்டும் Try பண்ணுங்க.',
      pinSavedSuccess: '4-Digit Screen PIN Lock Save ஆயிடுச்சு.',
      pinDisabledSuccess: 'Screen PIN Lock Off ஆயிடுச்சு.',
      lockScreenTitle: '4-Digit PIN போடுங்க',
      lockScreenSubtitle: 'MyWork Time Open பண்ண PIN Enter பண்ணுங்க',
      clearBtn: 'Clear',
      forgotPinBtn: 'PIN மறந்துபோச்சா?',
      forgotPinTitle: 'Screen PIN Lock Reset பண்ணணுமா?',
      forgotPinDesc: 'இது Device PIN Lock-ஐ நீக்கி Account Logout பண்ணும். உங்க Cloud Data பாதுகாப்பா இருக்கும்.',
      confirmResetPinBtn: 'Reset PIN',
      pinResetDone: 'PIN Lock Clear ஆயிடுச்சு. மறுபடி Login பண்ணுங்க.',
    },
  },
  fr: {
    appName: 'MyWork Time',
    nav: {
      dashboard: 'Tableau de bord',
      calendar: 'Calendrier mensuel',
      entry: 'Saisie du jour',
      history: 'Historique',
      reports: 'Rapports',
      settings: 'Paramètres',
      logWork: 'Log Work',
      more: 'Plus',
      collapseMenu: 'Menu icônes',
      expandMenu: 'Agrandir',
    },
    units: {
      h: 'h',
      m: 'm',
      hours: 'heures',
      minutes: 'minutes',
      days: 'jours',
      breaks: 'pauses',
    },
    dayTypes: {
      label: 'Type de journée',
      work: 'Jour travaillé',
      weekly_off: 'Repos (Week-end)',
      sick_leave: 'Arrêt maladie',
      personal_leave: 'Congé personnel / Autre',
      offShort: 'Repos',
      sickShort: 'Maladie',
      leaveShort: 'Congé',
      leaveSummaryNotice: 'Enregistré comme jour de repos / congé dans les Work Records (0h travail & 0h sup.).',
    },
    company: {
      sectionTitle: "Détails de l'entreprise",
      sectionDesc: 'Affiché partout comme nom du lieu de travail et ville (ex. Ansamble · Arpajon).',
      nameLabel: "Nom de l'entreprise",
      namePlaceholder: 'ex. Ansamble',
      locationLabel: 'Lieu / Ville',
      locationPlaceholder: 'ex. Arpajon',
      workplacePrefix: 'Entreprise',
      notConfiguredHint: "Définir l'entreprise et le lieu dans Paramètres",
    },
    dashboard: {
      title: 'Suivi du temps et heures supplémentaires',
      subtitle: 'Suivi indépendant des heures, Post Time, pauses thé, congés et heures supplémentaires.',
      todaysWorkHours: "Heures d'aujourd'hui",
      todaysOvertime: "Heures sup. aujourd'hui",
      thisWeekOvertime: 'Heures sup. cette semaine',
      thisMonthOvertime: 'Heures sup. ce mois-ci',
      totalAccumulatedOvertime: 'Total heures sup. cumulées',
      workingDays: 'Jours travaillés',
      leaveDaysCount: 'Repos / Congés',
      yearlyOvertime: 'Heures sup. cette année',
      regularHoursLabel: 'Heures normales',
      overtimeLabel: 'Heures supplémentaires',
      todayStatusLogged: "Enregistré pour aujourd'hui",
      todayStatusNotLogged: "Pas encore enregistré aujourd'hui",
      logTodayBtn: "Enregistrer aujourd'hui",
      editTodayBtn: "Modifier aujourd'hui",
      recentRecordsTitle: 'Enregistrements récents',
      viewAllHistory: "Voir tout l'historique",
      emptyTitle: 'Aucun enregistrement pour le moment',
      emptyDesc:
        'Enregistrez vos horaires, votre Post Time, vos pauses thé ou vos jours de repos/congés. Sauvegarde locale automatique.',
      logFirstEntry: 'Enregistrer le premier jour',
      scheduleSummary: 'Horaire actif',
      methodActualShort: 'Méthode heures travaillées réelles',
      methodFinishShort: 'Méthode fin planifiée',
    },
    entry: {
      newTitle: 'Saisie journalière',
      editTitle: 'Modifier la journée',
      subtitle: 'Enregistrez vos horaires, Post Time, pauses thé ou jours de repos / congés.',
      workDate: 'Date de travail',
      actualStartTime: 'Heure de début réelle',
      actualFinishTime: 'Heure de fin réelle',
      crossesMidnight: 'Poste de nuit (finit le lendemain)',
      crossesMidnightHint: "Activé automatiquement si l'heure de fin est antérieure au début.",
      duplicateDateNotice: 'Un enregistrement existe déjà pour cette date.',
      loadExistingRecord: "Charger l'enregistrement",
      postTimeSection: 'Post Time (30 min)',
      postTimeDesc: 'Habituellement déduit (non payé). Si NON pris, ces 30 min sont ajoutées aux heures sup.',
      postTimeTakenBtn: 'Post Time pris (Non payé)',
      postTimeNotTakenBtn: 'Post Time non pris (+30m HS)',
      postTimeNotTakenOtNote: 'Post Time non pris — ces 30 minutes sont ajoutées aux heures supplémentaires et enregistrées dans les Work Records.',
      recordPostTime: 'Post Time pris',
      postTimeDate: 'Date du Post Time',
      postTimeStart: 'Début Post Time',
      postTimeEnd: 'Fin Post Time',
      postTimeDuration: 'Durée Post Time',
      postTimeCompleted: 'Marquer le Post Time comme terminé',
      useDefaultPostTime: 'Défaut 30m',
      teaBreaksSection: 'Pauses thé (Payées)',
      teaBreaksDesc: 'Pauses payées — enregistrées dans votre historique sans ajouter ni déduire d’heures supplémentaires.',
      teaBreakCompleted: 'Marquer la pause thé comme effectuée',
      teaBreakTakenBtn: 'Pause thé prise (Payée)',
      teaBreakNotTakenBtn: 'Pause thé non prise',
      teaBreakNotTakenNote: 'Pause thé non prise — aucun changement sur les heures payées ni sur les heures supplémentaires.',
      useDefaultTeaBreak: 'Défaut',
      addTeaBreak: 'Ajouter une pause thé',
      breakStart: 'Début',
      breakEnd: 'Fin',
      breakDuration: 'Durée',
      breakNotes: 'Notes (optionnel)',
      breakNotesPlaceholder: 'ex. Pause matin',
      removeBreak: 'Supprimer',
      noTeaBreaks: 'Aucune pause thé ajoutée pour cette journée.',
      notesLabel: 'Notes (optionnel)',
      notesPlaceholder: 'Remarques sur la journée, heures sup. ou motif de congé...',
      liveCalculationTitle: 'Calcul en direct',
      totalElapsed: 'Durée totale écoulée',
      postTimeLabel: 'Post Time',
      teaBreaksTotal: 'Pauses thé (Payées)',
      actualWorkingTime: 'Temps de travail réel',
      regularWorkingHours: 'Heures normales',
      overtimeHours: 'Heures supplémentaires',
      deductedAsUnpaid: 'Déduit (Non payé)',
      addedToOvertime: 'Non pris · Ajouté aux heures sup.',
      recordedSeparately: 'Payée · Non déduite des HS',
      paidNoDeduction: 'Payée · Aucun impact HS',
      saveRecord: 'Enregistrer la journée',
      updateRecord: 'Mettre à jour',
      cancelEdit: 'Annuler',
      resetForm: 'Réinitialiser',
      useDefaultTimes: 'Remplir horaire par défaut',
      validationDateRequired: 'Veuillez saisir une date valide.',
      validationTimesRequired: 'Veuillez saisir des heures de début et de fin valides.',
      validationZeroDuration: "L'heure de fin doit différer du début sauf pour un poste de 24h.",
      validationPostTimeInvalid: 'Veuillez saisir des horaires valides pour le Post Time.',
      validationBreakInvalid: 'Veuillez saisir des horaires valides pour chaque pause thé.',
      savedSuccess: 'Journée enregistrée.',
      updatedSuccess: 'Journée mise à jour.',
      oldDateSavedTitle: 'Journée passée enregistrée',
      oldDateNextQuestion: 'Voulez-vous passer au jour suivant ?',
      oldDateYesNextDay: 'Oui, jour suivant',
      oldDateNoToday: "Non, aller à Aujourd'hui",
    },
    history: {
      title: 'Historique journalier',
      subtitle: 'Tableau détaillé des journées, repos/congés, Post Time, pauses thé et heures supplémentaires.',
      searchPlaceholder: 'Rechercher par date, congé ou note...',
      filterAll: 'Tous les jours',
      filterOvertimeOnly: 'Avec heures sup.',
      filterRegularOnly: 'Sans heures sup.',
      filterLeavesOnly: 'Repos / Congés',
      colDate: 'Date',
      colStartTime: 'Début',
      colFinishTime: 'Fin',
      colPostTime: 'Post Time',
      colTeaBreaks: 'Détails pauses thé',
      colRegularHours: 'Heures normales',
      colOvertime: 'Heures sup.',
      colTotalHours: 'Total heures',
      colActions: 'Actions',
      viewBtn: 'Voir',
      editBtn: 'Modifier',
      deleteBtn: 'Supprimer',
      notRecorded: 'Non pris',
      notTakenOtLabel: 'Non pris (+30m HS)',
      notTakenOtSuffix: '(+30m HS)',
      teaBreakTakenPaidLabel: 'Payée',
      teaBreakNotTakenLabel: 'Non prise',
      completed: 'Terminé',
      pending: 'En attente',
      noBreaks: 'Non prise',
      emptyTitle: 'Aucun enregistrement correspondant',
      emptyDesc: 'Modifiez vos filtres ou ajoutez une journée travaillée ou un congé.',
      detailModalTitle: 'Détails de la journée',
      closeBtn: 'Fermer',
      confirmDeleteTitle: "Supprimer l'enregistrement",
      confirmDeleteMsg: 'Voulez-vous vraiment supprimer la journée du',
      confirmDeleteBtn: 'Supprimer',
      cancelBtn: 'Annuler',
      deletedSuccess: 'Enregistrement supprimé.',
      midnightBadge: 'Lendemain',
    },
    calendar: {
      title: 'Calendrier mensuel',
      subtitle: 'Cliquez sur une date pour ouvrir directement la saisie "+ Log Work" de ce jour.',
      prevMonth: 'Précédent',
      nextMonth: 'Suivant',
      todayBtn: "Aujourd'hui",
      legendWorkingOvertime: 'Jour travaillé + Heures sup.',
      legendWorkingNormal: 'Jour travaillé (Sans heures sup.)',
      legendLeaveOrOff: 'Repos / Congé',
      legendMissingRecord: 'Enregistrement manquant',
      legendFutureOrOff: 'Non saisi / À venir',
      weekdaysShort: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
      overtimeTag: 'HS',
      regularTag: 'Norm',
      missingTag: 'Manquant',
      clickHint: 'Touchez une date pour saisir ou modifier cette journée.',
      monthViewBtn: 'Mois',
      weekViewBtn: 'Semaine',
      weekTitle: 'Calendrier hebdomadaire',
      prevWeek: 'Semaine précédente',
      nextWeek: 'Semaine suivante',
      weekSummaryTitle: 'Totaux de la semaine',
      tapToLogBtn: '+ Saisir journée',
      tapToEditBtn: 'Modifier',
    },
    reports: {
      title: 'Rapports horaires & heures supplémentaires',
      subtitle: 'Heures normales, heures supplémentaires et congés par jour, semaine, mois et année.',
      dailyReport: 'Rapport journalier',
      weeklyReport: 'Rapport hebdomadaire',
      monthlyReport: 'Rapport mensuel',
      yearlyReport: 'Rapport annuel',
      startDate: 'Date début',
      endDate: 'Date fin',
      presetThisWeek: 'Cette semaine',
      presetThisMonth: 'Ce mois',
      presetThisYear: 'Cette année',
      presetAllTime: 'Tout',
      exportFilteredCsv: 'Exporter CSV',
      summaryWorkingDays: 'Jours travaillés',
      summaryLeaveDays: 'Repos / Congés',
      summaryRegularHours: 'Heures normales',
      summaryOvertimeHours: 'Heures supplémentaires',
      summaryTotalWorking: 'Total heures travaillées',
      summaryPostTime: 'Post Time pris',
      summaryTeaBreaks: 'Pauses thé (Payées)',
      periodColumn: 'Période',
      daysColumn: 'Jours',
      regularColumn: 'Heures normales',
      overtimeColumn: 'Heures sup.',
      totalColumn: 'Total travaillé',
      monthlyOvertimeNotice: 'Les totaux mensuels sont affichés exactement en heures et minutes.',
      noDataInRange: 'Aucun enregistrement dans la plage sélectionnée.',
    },
    settings: {
      title: 'Paramètres et gestion des données',
      subtitle: "Entreprise, règles de calcul, thème, langue et sauvegardes chiffrées.",
      scheduleSection: 'Horaire de travail par défaut',
      scheduleNote:
        'La modification des paramètres conserve intactes toutes vos données historiques.',
      regularStartTime: 'Heure de début normale',
      regularFinishTime: 'Heure de fin normale',
      scheduledDuration: 'Durée planifiée totale',
      regularWorkingAllowance: 'Heures de travail normales (minutes)',
      regularPostStartTime: 'Début Post Time habituel',
      regularPostFinishTime: 'Fin Post Time habituelle',
      regularPostDuration: 'Durée du Post Time',
      defaultPostTimeMins: 'Post Time par défaut (minutes)',
      regularTeaBreakStartTime: 'Début pause thé habituelle',
      regularTeaBreakFinishTime: 'Fin pause thé habituelle',
      regularTeaBreakDuration: 'Durée de pause thé',
      overtimeMethodSection: 'Méthode de calcul des heures supplémentaires',
      methodActualTitle: 'Méthode A : Heures travaillées réelles',
      methodActualDesc:
        'Déduit le Post Time pris (non payé). Les pauses thé sont payées et n’affectent pas les heures sup. Heures sup. = Temps réel - Heures normales.',
      methodFinishTitle: 'Méthode B : Heure de fin planifiée',
      methodFinishDesc:
        "Calcule les heures supplémentaires au-delà de l'heure de fin normale, plus les 30 min si le Post Time n'est pas pris.",
      breakRulesSection: 'Règles Post Time et Pauses thé',
      postTimeUnpaidLabel: 'Déduire le Post Time lorsqu’il est pris (Non payé)',
      postTimeUnpaidDesc: 'Si NON pris, ces 30 minutes sont ajoutées aux heures supplémentaires.',
      teaBreaksUnpaidLabel: 'Déduire les pauses thé du temps de travail (Non payées)',
      teaBreaksUnpaidDesc:
        'Désactivé par défaut (Payée — sans ajout ni déduction des heures sup.). Activez uniquement si elles deviennent non payées.',
      appearanceSection: 'Apparence et langue',
      themeLabel: 'Thème de couleur',
      themeGray: 'Mode Gris',
      themeDark: 'Mode Sombre',
      themeDarkGreen: 'Mode Vert Foncé',
      themeDarkBlue: 'Mode Bleu Foncé',
      languageLabel: 'Langue',
      timeFormatLabel: "Format d'heure",
      format12h: '12 heures (04:00 AM)',
      format24h: '24 heures (04:00)',
      saveSettingsBtn: 'Enregistrer les paramètres',
      resetScheduleBtn: 'Réinitialiser horaire',
      settingsSavedSuccess: 'Paramètres enregistrés. Données existantes conservées.',
      dataManagementSection: 'Sauvegarde, restauration et export',
      dataManagementDesc:
        'Les données sont enregistrées automatiquement localement. Créez des sauvegardes chiffrées ou JSON.',
      encryptedBackupTitle: 'Sauvegarde et restauration chiffrées (AES-256-GCM)',
      encryptedBackupDesc:
        'Protégez votre historique par mot de passe avant de sauvegarder ou restaurer.',
      passwordLabel: 'Mot de passe',
      confirmPasswordLabel: 'Confirmer le mot de passe',
      passwordMinLength: 'Le mot de passe doit contenir au moins 6 caractères.',
      passwordMismatch: 'Les mots de passe ne correspondent pas.',
      downloadEncryptedBtn: 'Télécharger sauvegarde chiffrée',
      restoreEncryptedBtn: 'Choisir fichier chiffré',
      enterDecryptPassword: 'Mot de passe de déchiffrement',
      decryptAndPreviewBtn: 'Déchiffrer et valider',
      decryptError: 'Mot de passe incorrect ou fichier chiffré invalide.',
      jsonBackupTitle: 'Sauvegarde JSON et Export CSV',
      jsonBackupDesc: 'Exportez en JSON ou en CSV compatible Excel.',
      downloadJsonBtn: 'Sauvegarde JSON',
      restoreJsonBtn: 'Restaurer JSON',
      exportCsvBtn: 'Exporter CSV (Excel)',
      standaloneHtmlTitle: 'Application HTML autonome hors ligne',
      standaloneHtmlDesc:
        `Téléchargez le fichier HTML unique (${STANDALONE_HTML_FILENAME}) pour une utilisation hors ligne.`,
      downloadStandaloneBtn: `Télécharger ${STANDALONE_HTML_FILENAME}`,
      restorePreviewTitle: 'Sauvegarde validée prête à restaurer',
      restorePreviewInfo: 'enregistrements trouvés',
      restoreModeMerge: 'Fusionner avec les données existantes',
      restoreModeReplace: 'Remplacer toutes les données actuelles',
      confirmRestoreBtn: 'Confirmer la restauration',
      restoreSuccess: 'Sauvegarde restaurée avec succès.',
      invalidBackupFile: 'Fichier invalide ou corrompu. Aucune donnée modifiée.',
    },
    appInfo: {
      sectionTitle: "Informations et version de l'application",
      sectionDesc: 'Version actuelle, statistiques locales et état de mise à jour automatique PWA.',
      appNameLabel: "Nom de l'application",
      versionLabel: 'Version',
      schemaLabel: 'Schéma de données',
      totalRecordsLabel: 'Enregistrements',
      storageUsedLabel: 'Stockage local utilisé',
      pwaStatusLabel: 'État PWA Auto-Update',
      statusReady: 'Actif · Prêt hors ligne (Auto-Update)',
      statusChecking: 'Vérification des mises à jour...',
      statusUpdateAvailable: 'Nouvelle version trouvée — installation...',
      statusUpdated: 'Mis à jour vers la dernière version',
      statusUnsupported: 'Mode navigateur',
      lastCheckedLabel: 'Dernière vérification',
      checkUpdatesBtn: 'Vérifier les mises à jour',
      installedModeLabel: 'Application installée (Standalone)',
      browserModeLabel: 'Mode navigateur',
      compatibilityLabel: 'Plateformes',
      compatibilityValue: 'PC, Android & iOS PWA · Hors ligne',
    },
    pwa: {
      installAppBtn: "Installer l'application",
      installIOSBtn: 'Installer sur iOS',
      iosGuideTitle: 'Installer MyWork Time sur iPhone / iPad',
      iosGuideSteps: "1. Touchez le bouton Partager dans Safari. 2. Faites défiler et touchez Sur l'écran d'accueil.",
      offlineBanner: 'Mode hors ligne — Données locales actives.',
      installSectionTitle: 'Installer sur Mobile et PC (PWA)',
      installSectionDesc: 'Installez MyWork Time comme application autonome hors ligne sur Android, iOS ou PC.',
      manualInstallHint: "Si l'invite n'apparaît pas automatiquement : sur Android Chrome touchez Menu (⋮) → Installer l'application ; sur PC Chrome/Edge cliquez sur l'icône Installer dans la barre d'adresse.",
    },
    auth: {
      headerSignInBtn: 'Connexion',
      headerSyncing: 'Synchro...',
      headerSynced: 'Synchronisé',
      headerVerifyNeeded: 'Vérifier e-mail',
      modalTitle: 'Compte & Synchro Cloud',
      modalSubtitle: 'Connectez-vous par e-mail ou Google sur PC et mobile pour synchroniser vos données gratuitement.',
      signInTab: 'Connexion E-mail',
      createAccountTab: 'Créer un compte',
      emailLabel: 'Adresse e-mail',
      emailPlaceholder: 'vous@exemple.com',
      passwordLabel: 'Mot de passe',
      passwordPlaceholder: 'Au moins 6 caractères',
      displayNameLabel: 'Nom (optionnel)',
      displayNamePlaceholder: 'ex. Karthik',
      signInBtn: 'Se connecter par e-mail',
      createAccountBtn: 'Créer un compte gratuit',
      forgotPasswordBtn: 'Mot de passe oublié ?',
      resetEmailSent: 'Lien de réinitialisation envoyé à votre adresse e-mail.',
      orDivider: 'OU',
      googleSignInBtn: 'Continuer avec Google',
      verifyEmailTitle: 'Vérifiez votre e-mail pour activer la synchro',
      verifyEmailDesc: 'Un lien de vérification a été envoyé à votre e-mail (vérifiez aussi les spams). Cliquez sur ce lien puis appuyez sur Actualiser ci-dessous.',
      refreshVerifyBtn: "J'ai vérifié — Actualiser",
      resendVerifyBtn: "Renvoyer l'e-mail de vérification",
      verifySentNotice: 'E-mail de vérification renvoyé.',
      notVerifiedYet: "Votre e-mail n'est pas encore vérifié. Cliquez d'abord sur le lien reçu.",
      signedInTitle: 'Synchro Cloud Active (Gratuit)',
      accountEmailLabel: 'Compte connecté',
      syncStatusLabel: 'État de synchro',
      syncedRecordsLabel: 'Journées Cloud',
      lastSyncedLabel: 'Dernière synchro',
      syncNowBtn: 'Synchroniser maintenant',
      signOutBtn: 'Se déconnecter',
      signedOutSuccess: 'Déconnecté. Vos données locales restent enregistrées.',
      signedInSuccess: 'Connecté. Synchronisation PC & mobile active.',
      accountCreatedSuccess: 'Compte créé. Vérifiez votre e-mail pour activer la synchro.',
      syncCompleteNotice: 'Synchronisation terminée.',
      quotaExceededMsg: 'Quota gratuit quotidien atteint. Réinitialisation demain ; vos données restent sauvegardées localement.',
      emailNotEnabledHint: "Activez E-mail/Mot de passe dans Firebase Console (Authentication → Sign-in method), ou utilisez Google.",
      invalidCredentialsErr: 'E-mail ou mot de passe incorrect.',
      emailInUseErr: 'Un compte existe déjà pour cet e-mail. Essayez de vous connecter.',
      weakPasswordErr: 'Le mot de passe doit contenir au moins 6 caractères.',
      genericAuthErr: 'Impossible de finaliser la connexion. Veuillez réessayer.',
      settingsSectionTitle: 'Compte Cloud & Synchro PC–Mobile (Gratuit)',
      settingsSectionDesc: 'Connectez-vous avec votre e-mail ou Google sur PC et mobile pour synchroniser vos données en temps réel.',
      manageAccountBtn: 'Gérer le compte & synchro',
      freePlanNote: 'Synchro Cloud gratuite · Fonctionne aussi hors ligne et se synchronise au retour en ligne.',
    },
    pinLock: {
      sectionTitle: 'Verrouillage par code PIN (4 chiffres)',
      sectionDesc: "Protégez vos journées et heures supplémentaires avec un code PIN à 4 chiffres à l'ouverture.",
      statusEnabled: 'Code PIN actif',
      statusDisabled: 'Code PIN désactivé',
      newPinLabel: 'Nouveau PIN (4 chiffres)',
      confirmPinLabel: 'Confirmer le PIN',
      currentPinLabel: 'PIN actuel',
      pinPlaceholder: '••••',
      setPinBtn: 'Activer le PIN',
      changePinBtn: 'Modifier le PIN',
      disablePinBtn: 'Désactiver le PIN',
      lockNowBtn: 'Verrouiller',
      lockOnBackgroundLabel: 'Verrouillage auto en arrière-plan',
      lockOnBackgroundDesc: "Verrouille automatiquement l'écran après 15 secondes en arrière-plan.",
      pinFormatError: 'Veuillez saisir exactement 4 chiffres (0-9).',
      pinMismatchError: 'Les codes PIN ne correspondent pas.',
      wrongPinError: 'Code PIN incorrect. Veuillez réessayer.',
      pinSavedSuccess: 'Verrouillage PIN à 4 chiffres activé.',
      pinDisabledSuccess: 'Verrouillage PIN désactivé.',
      lockScreenTitle: 'Saisir le code PIN',
      lockScreenSubtitle: 'Déverrouillez MyWork Time pour accéder à vos données',
      clearBtn: 'Effacer',
      forgotPinBtn: 'PIN oublié ?',
      forgotPinTitle: 'Réinitialiser le code PIN ?',
      forgotPinDesc: 'Supprime le code PIN local et déconnecte la synchro sur cet appareil. Vos données Cloud restent intactes.',
      confirmResetPinBtn: 'Réinitialiser',
      pinResetDone: 'Code PIN supprimé. Reconnectez-vous pour synchroniser.',
    },
  },
};
