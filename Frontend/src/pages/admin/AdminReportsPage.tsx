import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { Download, Printer, Calendar, FileBarChart, RefreshCw } from 'lucide-react';
import { reportService } from '../../services/reportService';
import { useSettings } from '../../hooks/useSettings';
import { formatCurrency, extractErrorMessage } from '../../utils/formatters';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import type {
  DailySalesReportDto,
  MonthlySalesReportDto,
  OrderSummaryReportDto,
  ProductSalesReportDto,
  ReportType,
} from '../../types';

const REPORT_TABS: { id: ReportType; label: string }[] = [
  { id: 'daily', label: 'Daily Sales' },
  { id: 'monthly', label: 'Monthly Sales' },
  { id: 'products', label: 'Product Sales' },
  { id: 'orders', label: 'Order Summary' },
];

function getDefaultStartDate(): string {
  const d = new Date();
  d.setDate(d.getDate() - 30);
  return d.toISOString().slice(0, 10);
}

function getTodayDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function AdminReportsPage() {
  const { t } = useSettings();
  const [activeTab, setActiveTab] = useState<ReportType>('daily');
  const [startDate, setStartDate] = useState(getDefaultStartDate);
  const [endDate, setEndDate] = useState(getTodayDate);
  const [year, setYear] = useState(new Date().getFullYear());

  const [dailyRows, setDailyRows] = useState<DailySalesReportDto[]>([]);
  const [monthlyRows, setMonthlyRows] = useState<MonthlySalesReportDto[]>([]);
  const [productRows, setProductRows] = useState<ProductSalesReportDto[]>([]);
  const [orderRows, setOrderRows] = useState<OrderSummaryReportDto[]>([]);

  const [loading, setLoading] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [error, setError] = useState('');

  const loadReport = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      if (activeTab === 'daily') {
        setDailyRows(await reportService.getDailySales(startDate, endDate));
      } else if (activeTab === 'monthly') {
        setMonthlyRows(await reportService.getMonthlySales(year));
      } else if (activeTab === 'products') {
        setProductRows(await reportService.getProductSales(startDate, endDate));
      } else {
        setOrderRows(await reportService.getOrderSummary(startDate, endDate));
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load report data.'));
    } finally {
      setLoading(false);
    }
  }, [activeTab, startDate, endDate, year]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  const handleExportPdf = async (inline: boolean) => {
    setPdfBusy(true);
    setError('');
    try {
      const params =
        activeTab === 'monthly'
          ? { year }
          : { startDate: startDate || undefined, endDate: endDate || undefined };
      const blob = await reportService.fetchPdfBlob(activeTab, params, inline);
      const url = URL.createObjectURL(blob);

      if (inline) {
        window.open(url, '_blank', 'noopener,noreferrer');
      } else {
        const a = document.createElement('a');
        a.href = url;
        a.download = `aquabloom-${activeTab}-report.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
      }
      setTimeout(() => URL.revokeObjectURL(url), 15000);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.data instanceof Blob) {
        try {
          const text = await err.response.data.text();
          const parsed = JSON.parse(text) as { message?: string };
          setError(parsed.message || 'Failed to export PDF report.');
        } catch {
          setError('Failed to export PDF report.');
        }
      } else {
        setError(extractErrorMessage(err, 'Failed to export PDF report.'));
      }
    } finally {
      setPdfBusy(false);
    }
  };

  const activeRowsCount =
    activeTab === 'daily'
      ? dailyRows.length
      : activeTab === 'monthly'
      ? monthlyRows.length
      : activeTab === 'products'
      ? productRows.length
      : orderRows.length;

  const totalRevenue =
    activeTab === 'daily'
      ? dailyRows.reduce((sum, r) => sum + Number(r.totalRevenue ?? 0), 0)
      : activeTab === 'monthly'
      ? monthlyRows.reduce((sum, r) => sum + Number(r.totalRevenue ?? 0), 0)
      : activeTab === 'products'
      ? productRows.reduce((sum, r) => sum + Number(r.totalRevenue ?? 0), 0)
      : orderRows.reduce((sum, r) => sum + Number(r.totalAmount ?? 0), 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-serif font-bold text-[#183B2B]">{t('reportsTitle')}</h2>
          <p className="text-xs text-[#183B2B]/70 mt-0.5">{t('reportsSubtitle')}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={pdfBusy}
            onClick={() => handleExportPdf(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-[#1B5E3B]/20 text-xs font-bold text-[#183B2B] hover:border-[#1B5E3B] transition disabled:opacity-50"
          >
            <Printer className="w-4 h-4 text-[#1B5E3B]" /> {t('previewPrint')}
          </button>
          <button
            type="button"
            disabled={pdfBusy}
            onClick={() => handleExportPdf(false)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1B5E3B] text-white text-xs font-bold hover:opacity-90 transition shadow-sm disabled:opacity-50"
          >
            <Download className="w-4 h-4" /> {pdfBusy ? '...' : t('downloadPdf')}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#1B5E3B]/10 p-4 shadow-sm space-y-4">
        <div className="flex flex-wrap gap-2">
          {REPORT_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                activeTab === tab.id
                  ? 'bg-[#1B5E3B] text-white shadow-sm'
                  : 'bg-[#F8F7EF] text-[#183B2B] hover:bg-[#78B96D]/20'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4 pt-3 border-t border-[#1B5E3B]/10">
          {activeTab === 'monthly' ? (
            <div className="flex items-center gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#183B2B]/70 mb-1">Report Year</label>
                <input
                  type="number"
                  min={2020}
                  max={2099}
                  value={year}
                  onChange={(e) => setYear(Number(e.target.value))}
                  className="px-3 py-2 rounded-xl border border-[#1B5E3B]/20 text-xs font-semibold w-28"
                />
              </div>
              <button
                type="button"
                onClick={loadReport}
                className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#E9D85A] text-[#183B2B] text-xs font-bold hover:brightness-95"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Refresh
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-end gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#183B2B]/70 mb-1">
                  <Calendar className="w-3 h-3 inline mr-1" /> Start Date
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-[#1B5E3B]/20 text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#183B2B]/70 mb-1">
                  <Calendar className="w-3 h-3 inline mr-1" /> End Date
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-[#1B5E3B]/20 text-xs font-semibold"
                />
              </div>
              <button
                type="button"
                onClick={loadReport}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#E9D85A] text-[#183B2B] text-xs font-bold hover:brightness-95"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Apply Filter
              </button>
            </div>
          )}

          <div className="px-4 py-2 rounded-xl bg-[#F8F7EF] border border-[#1B5E3B]/15 text-xs">
            <span className="text-[#183B2B]/70 font-semibold">Total Revenue: </span>
            <span className="text-sm font-bold text-[#1B5E3B]">{formatCurrency(totalRevenue)}</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
          {error}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-[#1B5E3B]/10 shadow-sm overflow-x-auto">
        {loading ? (
          <LoadingSpinner label="Running stored procedure..." />
        ) : activeRowsCount === 0 ? (
          <div className="p-10 text-center text-xs text-[#183B2B]/65">
            <FileBarChart className="w-8 h-8 text-[#1B5E3B]/40 mx-auto mb-2" />
            No active sales records found for the selected filter.
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              {activeTab === 'daily' && (
                <tr className="bg-[#F8F7EF] text-xs font-bold text-[#183B2B]/75 border-b border-[#1B5E3B]/10">
                  <th className="py-3.5 px-4">Sale Date</th>
                  <th className="py-3.5 px-4 text-right">Total Orders</th>
                  <th className="py-3.5 px-4 text-right">Items Sold</th>
                  <th className="py-3.5 px-4 text-right">Avg Order Value</th>
                  <th className="py-3.5 px-4 text-right">Total Revenue</th>
                </tr>
              )}
              {activeTab === 'monthly' && (
                <tr className="bg-[#F8F7EF] text-xs font-bold text-[#183B2B]/75 border-b border-[#1B5E3B]/10">
                  <th className="py-3.5 px-4">Month Label</th>
                  <th className="py-3.5 px-4">Month Name</th>
                  <th className="py-3.5 px-4 text-right">Total Orders</th>
                  <th className="py-3.5 px-4 text-right">Items Sold</th>
                  <th className="py-3.5 px-4 text-right">Total Revenue</th>
                </tr>
              )}
              {activeTab === 'products' && (
                <tr className="bg-[#F8F7EF] text-xs font-bold text-[#183B2B]/75 border-b border-[#1B5E3B]/10">
                  <th className="py-3.5 px-4">Product Name</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4 text-right">Order Count</th>
                  <th className="py-3.5 px-4 text-right">Qty Sold</th>
                  <th className="py-3.5 px-4 text-right">Avg Unit Price</th>
                  <th className="py-3.5 px-4 text-right">Total Revenue</th>
                </tr>
              )}
              {activeTab === 'orders' && (
                <tr className="bg-[#F8F7EF] text-xs font-bold text-[#183B2B]/75 border-b border-[#1B5E3B]/10">
                  <th className="py-3.5 px-4">Order #</th>
                  <th className="py-3.5 px-4">Order Date</th>
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Payment</th>
                  <th className="py-3.5 px-4 text-right">Items</th>
                  <th className="py-3.5 px-4 text-right">Total Amount</th>
                </tr>
              )}
            </thead>
            <tbody className="divide-y divide-[#1B5E3B]/10 text-xs">
              {activeTab === 'daily' &&
                dailyRows.map((r) => (
                  <tr key={r.saleDate} className="hover:bg-[#F8F7EF]/40">
                    <td className="py-3 px-4 font-bold text-[#183B2B]">{r.saleDate}</td>
                    <td className="py-3 px-4 text-right">{r.totalOrders}</td>
                    <td className="py-3 px-4 text-right">{r.totalItemsSold}</td>
                    <td className="py-3 px-4 text-right">{formatCurrency(r.avgOrderValue)}</td>
                    <td className="py-3 px-4 text-right font-bold text-[#1B5E3B]">{formatCurrency(r.totalRevenue)}</td>
                  </tr>
                ))}

              {activeTab === 'monthly' &&
                monthlyRows.map((r) => (
                  <tr key={r.monthLabel} className="hover:bg-[#F8F7EF]/40">
                    <td className="py-3 px-4 font-bold text-[#183B2B]">{r.monthLabel}</td>
                    <td className="py-3 px-4">{r.monthName}</td>
                    <td className="py-3 px-4 text-right">{r.totalOrders}</td>
                    <td className="py-3 px-4 text-right">{r.totalItemsSold}</td>
                    <td className="py-3 px-4 text-right font-bold text-[#1B5E3B]">{formatCurrency(r.totalRevenue)}</td>
                  </tr>
                ))}

              {activeTab === 'products' &&
                productRows.map((r) => (
                  <tr key={r.productId} className="hover:bg-[#F8F7EF]/40">
                    <td className="py-3 px-4 font-bold text-[#183B2B]">{r.productName}</td>
                    <td className="py-3 px-4">{r.categoryName}</td>
                    <td className="py-3 px-4 text-right">{r.orderCount}</td>
                    <td className="py-3 px-4 text-right font-semibold">{r.totalQuantitySold}</td>
                    <td className="py-3 px-4 text-right">{formatCurrency(r.unitPrice)}</td>
                    <td className="py-3 px-4 text-right font-bold text-[#1B5E3B]">{formatCurrency(r.totalRevenue)}</td>
                  </tr>
                ))}

              {activeTab === 'orders' &&
                orderRows.map((r) => (
                  <tr key={r.orderId} className="hover:bg-[#F8F7EF]/40">
                    <td className="py-3 px-4 font-bold text-[#1B5E3B]">{r.orderNumber}</td>
                    <td className="py-3 px-4 text-[#183B2B]/75">{r.orderDate}</td>
                    <td className="py-3 px-4 font-medium">{r.customerName}</td>
                    <td className="py-3 px-4">
                      <StatusBadge status={r.status} />
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={r.paymentStatus} type="payment" />
                    </td>
                    <td className="py-3 px-4 text-right">{r.totalItems}</td>
                    <td className="py-3 px-4 text-right font-bold text-[#1B5E3B]">{formatCurrency(r.totalAmount)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
