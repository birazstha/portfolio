export function ProjectMockup({ slug }: { slug: string }) {
  switch (slug) {
    case "erps":
      return (
        <div
          aria-hidden="true"
          className="w-full h-full bg-[#f7f6f3] dark:bg-[#0f1014] p-2.5 sm:p-3 flex gap-2.5 select-none overflow-hidden text-left"
        >
          {/* Modernized SKDS Admin Sidebar */}
          <div className="w-[24%] rounded-xl bg-[#13151b] dark:bg-[#171922] border border-white/5 p-2 sm:p-2.5 flex flex-col justify-between shrink-0">
            <div className="space-y-2">
              <div className="px-1.5 py-1 border-b border-white/10 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#ed403b] shrink-0" />
                <span className="font-mono text-[7.5px] sm:text-[8px] font-semibold tracking-[0.12em] uppercase text-white truncate">
                  SKDS Admin
                </span>
              </div>

              <div className="space-y-0.5 pt-0.5">
                {[
                  { label: "Dashboard", active: true },
                  { label: "Admissions", active: false },
                  { label: "Attendance", active: false },
                  { label: "Income", active: false },
                  { label: "Expenses", active: false },
                  { label: "Savings", active: false },
                  { label: "Analytics", active: false },
                  { label: "Staff & Salary", active: false },
                ].map((item) => (
                  <div
                    key={item.label}
                    className={`px-2 py-1 rounded-md font-mono text-[7px] sm:text-[7.5px] truncate flex items-center gap-1.5 ${
                      item.active
                        ? "bg-[#ed403b] text-white font-medium shadow-sm"
                        : "text-white/55"
                    }`}
                  >
                    <span
                      className={`w-1 h-1 rounded-full shrink-0 ${
                        item.active ? "bg-white" : "bg-white/25"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="pt-1 border-t border-white/10 flex items-center justify-between px-1">
              <span className="font-mono text-[6.5px] text-white/40 truncate">
                Admin · SKDS
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
            </div>
          </div>

          {/* Modernized Main Dashboard Content */}
          <div className="flex-1 min-w-0 flex flex-col gap-2">
            {/* Top Bar: Title + Date Filter + Actions */}
            <div className="flex items-center justify-between gap-2 px-0.5">
              <div className="min-w-0">
                <p className="font-sans text-[9px] sm:text-[10px] font-semibold text-[#111217] dark:text-[#f4f3f0] truncate">
                  Dashboard Management
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <span className="px-1.5 py-0.5 rounded-md bg-white dark:bg-[#191b23] border border-[#e7e4de] dark:border-[#2a2d38] font-mono text-[6.5px] text-[#5c5a55] dark:text-[#9f9d97]">
                  2083-08-23
                </span>
                <span className="px-1.5 py-0.5 rounded-md bg-[#13151b] dark:bg-[#f4f3f0] text-white dark:text-[#111217] font-mono text-[6.5px] font-medium">
                  Export
                </span>
              </div>
            </div>

            {/* Clean 4-Card KPI Strip (from real SKDS metrics) */}
            <div className="grid grid-cols-4 gap-1.5">
              {[
                {
                  label: "Admissions",
                  value: "4",
                  dot: "bg-sky-500",
                  accent: "text-[#111217] dark:text-[#f4f3f0]",
                },
                {
                  label: "Income",
                  value: "Rs. 27k",
                  dot: "bg-emerald-500",
                  accent: "text-emerald-600 dark:text-emerald-400",
                },
                {
                  label: "Expenses",
                  value: "Rs. 0",
                  dot: "bg-[#ed403b]",
                  accent: "text-[#6b6b6b] dark:text-[#96938d]",
                },
                {
                  label: "Closing",
                  value: "Rs. 27k",
                  dot: "bg-amber-500",
                  accent: "text-[#111217] dark:text-[#f4f3f0]",
                },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-lg bg-white dark:bg-[#171922] border border-[#eae7e1] dark:border-[#272a36] px-2 py-1.5 min-w-0"
                >
                  <div className="flex items-center gap-1">
                    <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${kpi.dot}`} />
                    <span className="font-mono text-[6.5px] uppercase tracking-wider text-[#7a7771] dark:text-[#94918b] truncate">
                      {kpi.label}
                    </span>
                  </div>
                  <p className={`font-sans text-[10px] sm:text-[11px] font-semibold mt-0.5 truncate ${kpi.accent}`}>
                    {kpi.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Modernized Daily Ledger Table */}
            <div className="flex-1 min-h-0 rounded-xl bg-white dark:bg-[#171922] border border-[#eae7e1] dark:border-[#272a36] overflow-hidden flex flex-col">
              <div className="grid grid-cols-12 gap-1 px-2.5 py-1.5 bg-[#f5f3ef] dark:bg-[#1e212c] border-b border-[#ece9e2] dark:border-[#2a2d3a] font-mono text-[6.5px] uppercase tracking-wider text-[#6e6b65] dark:text-[#9a9892]">
                <span className="col-span-5">Particular</span>
                <span className="col-span-2 text-center">Type</span>
                <span className="col-span-3 text-right">Amount</span>
                <span className="col-span-2 text-right">Method</span>
              </div>

              <div className="flex-1 divide-y divide-[#f2efe9] dark:divide-[#232632] flex flex-col justify-start px-2.5 py-0.5">
                {[
                  { item: "Admission Installment", amount: "Rs. 5,000", method: "Cash" },
                  { item: "New Student Admission", amount: "Rs. 2,000", method: "Cash" },
                  { item: "Admission Installment", amount: "Rs. 1,500", method: "Cash" },
                  { item: "Shutter Fare", amount: "Rs. 1,400", method: "Cash" },
                ].map((row, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-12 gap-1 items-center py-1 text-[7px] sm:text-[7.5px]"
                  >
                    <span className="col-span-5 font-sans font-medium text-[#1c1d22] dark:text-[#e6e4de] truncate">
                      {row.item}
                    </span>
                    <span className="col-span-2 flex justify-center">
                      <span className="px-1.5 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 font-mono text-[6px] font-medium">
                        INCOME
                      </span>
                    </span>
                    <span className="col-span-3 text-right font-mono font-medium text-[#111217] dark:text-[#f4f3f0] truncate">
                      {row.amount}
                    </span>
                    <span className="col-span-2 text-right font-mono text-[#7a7771] dark:text-[#94918b] truncate">
                      {row.method}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      );

    case "rajphoto":
      return (
        <div
          aria-hidden="true"
          className="w-full h-full bg-[#f7f6f3] dark:bg-[#0f1014] p-2.5 sm:p-3 flex gap-2.5 select-none overflow-hidden text-left"
        >
          {/* Modernized Raj Photo Pasal Studio ERP Sidebar */}
          <div className="w-[24%] rounded-xl bg-[#13151b] dark:bg-[#171922] border border-white/5 p-2 sm:p-2.5 flex flex-col justify-between shrink-0">
            <div className="space-y-2">
              <div className="px-1.5 py-1 border-b border-white/10 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#ed403b] shrink-0" />
                <span className="font-mono text-[7.5px] sm:text-[8px] font-semibold tracking-[0.12em] uppercase text-white truncate">
                  Raj Photo
                </span>
              </div>

              <div className="space-y-0.5 pt-0.5">
                {[
                  { label: "Dashboard", active: true },
                  { label: "Billing", active: false },
                  { label: "Income", active: false },
                  { label: "Expenses", active: false },
                  { label: "Savings", active: false },
                  { label: "Customers", active: false },
                  { label: "Analytics", active: false },
                  { label: "Branches", active: false },
                ].map((item) => (
                  <div
                    key={item.label}
                    className={`px-2 py-1 rounded-md font-mono text-[7px] sm:text-[7.5px] truncate flex items-center gap-1.5 ${
                      item.active
                        ? "bg-[#ed403b] text-white font-medium shadow-sm"
                        : "text-white/55"
                    }`}
                  >
                    <span
                      className={`w-1 h-1 rounded-full shrink-0 ${
                        item.active ? "bg-white" : "bg-white/25"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="pt-1 border-t border-white/10 flex items-center justify-between px-1">
              <span className="font-mono text-[6.5px] text-white/40 truncate">
                Raj Photo ERP
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
            </div>
          </div>

          {/* Modernized Studio Dashboard Content */}
          <div className="flex-1 min-w-0 flex flex-col gap-2">
            {/* Top Bar: Title + Date + Actions */}
            <div className="flex items-center justify-between gap-2 px-0.5">
              <div className="min-w-0">
                <p className="font-sans text-[9px] sm:text-[10px] font-semibold text-[#111217] dark:text-[#f4f3f0] truncate">
                  Dashboard Management
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <span className="px-1.5 py-0.5 rounded-md bg-white dark:bg-[#191b23] border border-[#e7e4de] dark:border-[#2a2d38] font-mono text-[6.5px] text-[#5c5a55] dark:text-[#9f9d97]">
                  2083-08-09
                </span>
                <span className="px-1.5 py-0.5 rounded-md bg-[#13151b] dark:bg-[#f4f3f0] text-white dark:text-[#111217] font-mono text-[6.5px] font-medium">
                  Export
                </span>
              </div>
            </div>

            {/* Clean 4-Card KPI Strip (from real Raj Photo metrics) */}
            <div className="grid grid-cols-4 gap-1.5">
              {[
                {
                  label: "Income",
                  value: "Rs. 4,775",
                  dot: "bg-emerald-500",
                  accent: "text-emerald-600 dark:text-emerald-400",
                },
                {
                  label: "Expenses",
                  value: "Rs. 65",
                  dot: "bg-[#ed403b]",
                  accent: "text-[#ed403b]",
                },
                {
                  label: "Savings",
                  value: "Rs. 5,500",
                  dot: "bg-indigo-500",
                  accent: "text-[#111217] dark:text-[#f4f3f0]",
                },
                {
                  label: "Net Cash",
                  value: "Rs. 4,710",
                  dot: "bg-amber-500",
                  accent: "text-[#111217] dark:text-[#f4f3f0]",
                },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-lg bg-white dark:bg-[#171922] border border-[#eae7e1] dark:border-[#272a36] px-2 py-1.5 min-w-0"
                >
                  <div className="flex items-center gap-1">
                    <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${kpi.dot}`} />
                    <span className="font-mono text-[6.5px] uppercase tracking-wider text-[#7a7771] dark:text-[#94918b] truncate">
                      {kpi.label}
                    </span>
                  </div>
                  <p className={`font-sans text-[10px] sm:text-[11px] font-semibold mt-0.5 truncate ${kpi.accent}`}>
                    {kpi.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Modernized Studio Transaction Ledger */}
            <div className="flex-1 min-h-0 rounded-xl bg-white dark:bg-[#171922] border border-[#eae7e1] dark:border-[#272a36] overflow-hidden flex flex-col">
              <div className="grid grid-cols-12 gap-1 px-2.5 py-1.5 bg-[#f5f3ef] dark:bg-[#1e212c] border-b border-[#ece9e2] dark:border-[#2a2d3a] font-mono text-[6.5px] uppercase tracking-wider text-[#6e6b65] dark:text-[#9a9892]">
                <span className="col-span-5">Particular</span>
                <span className="col-span-3 text-center">Type</span>
                <span className="col-span-2 text-right">Amount</span>
                <span className="col-span-2 text-right">Cashier</span>
              </div>

              <div className="flex-1 divide-y divide-[#f2efe9] dark:divide-[#232632] flex flex-col justify-start px-2.5 py-0.5">
                {[
                  {
                    item: "Urgent Re-print (PP)",
                    type: "INCOME",
                    badge: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400",
                    amount: "Rs. 200",
                    cashier: "Raj",
                  },
                  {
                    item: "Photo Delivery",
                    type: "INCOME",
                    badge: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400",
                    amount: "Rs. 125",
                    cashier: "Raj",
                  },
                  {
                    item: "Co-op Deposit",
                    type: "SAVINGS",
                    badge: "bg-indigo-500/12 text-indigo-700 dark:text-indigo-300",
                    amount: "Rs. 500",
                    cashier: "Raj",
                  },
                  {
                    item: "Staff Lunch",
                    type: "EXPENSE",
                    badge: "bg-[#ed403b]/12 text-[#ed403b]",
                    amount: "Rs. 65",
                    cashier: "Raj",
                  },
                ].map((row, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-12 gap-1 items-center py-1 text-[7px] sm:text-[7.5px]"
                  >
                    <span className="col-span-5 font-sans font-medium text-[#1c1d22] dark:text-[#e6e4de] truncate">
                      {row.item}
                    </span>
                    <span className="col-span-3 flex justify-center">
                      <span
                        className={`px-1.5 py-0.5 rounded-full font-mono text-[6px] font-medium ${row.badge}`}
                      >
                        {row.type}
                      </span>
                    </span>
                    <span className="col-span-2 text-right font-mono font-medium text-[#111217] dark:text-[#f4f3f0] truncate">
                      {row.amount}
                    </span>
                    <span className="col-span-2 text-right font-mono text-[#7a7771] dark:text-[#94918b] truncate">
                      {row.cashier}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      );

    case "kothakhali":
    case "glamlab":
    case "blossoms":
    default:
      return (
        <div
          aria-hidden="true"
          className="w-full h-full bg-[#f5f3ef] dark:bg-[#141418] flex items-center justify-center p-6"
        >
          <div className="text-center space-y-1.5 opacity-60">
            <span className="inline-block w-2 h-2 rounded-full bg-[#ed403b]" />
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b] dark:text-[#9e9b95]">
              Preview
            </p>
          </div>
        </div>
      );
  }
}
