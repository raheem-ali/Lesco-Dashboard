import  { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';

export default function DefaultersTable() {
    const [defaulters, setDefaulters] = useState([]);
    const [meta, setMeta] = useState(null);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [circleId] = useState('');
    const [status, setStatus] = useState('');
    const [page, setPage] = useState(1);

    useEffect(() => {
        axios.get('http://127.0.0.1:8000/api/dashboard/defaulters', {
            params: { page, search, circle_id: circleId, status }
        })
        .then(response => {
            if (response.data.success) {
                setDefaulters(response.data.data.data);
                setMeta(response.data.data); 
            }
            setLoading(false);
        })
        .catch(() => setLoading(false));
    }, [page, search, circleId, status]);

    return (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm mt-6">
            <h3 className="text-slate-900 font-bold text-base mb-4">Defaulter Ledger Records</h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="relative">
                    <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search Consumer or Ref Num..."
                        value={search}
                        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                        className="pl-10 pr-4 py-2 w-full text-xs rounded-xl border border-gray-200 focus:outline-none focus:border-emerald-400"
                    />
                </div>

                <select
                    value={status}
                    onChange={(e) => { setStatus(e.target.value); setPage(1); }}
                    className="px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none bg-white"
                >
                    <option value="">All Statuses</option>
                    <option value="active">Active</option>
                    <option value="disconnected">Disconnected</option>
                </select>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                    <thead>
                        <tr className="bg-slate-50 text-gray-400 uppercase font-bold border-b border-slate-100">
                            <th className="py-3 px-4">Consumer Name</th>
                            <th className="py-3 px-4">Ref Number</th>
                            <th className="py-3 px-4">Status</th>
                            <th className="py-3 px-4 text-right">Outstanding Amount</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 text-slate-700 font-medium">
                        {loading ? (
                            <tr><td colSpan="4" className="py-8 text-center text-gray-400 animate-pulse">Loading Ledger...</td></tr>
                        ) : defaulters.length === 0 ? (
                            <tr><td colSpan="4" className="py-8 text-center text-gray-400">No records found.</td></tr>
                        ) : (
                            defaulters.map((item) => (
                                <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="py-3.5 px-4 font-bold text-slate-800">{item.consumer_name}</td>
                                    <td className="py-3.5 px-4 font-mono text-gray-500">{item.reference_number}</td>
                                    <td className="py-3.5 px-4">
                                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                                            item.status === 'active' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
                                        }`}>
                                            {item.status}
                                        </span>
                                    </td>
                                    <td className="py-3.5 px-4 text-right text-red-500 font-bold">
                                        Rs. {Number(item.outstanding_amount).toLocaleString()}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {meta && (
                <div className="flex items-center justify-between border-t border-gray-50 pt-4 mt-4 text-xs font-semibold text-gray-500">
                    <p>Showing page {meta.current_page} of {meta.last_page}</p>
                    <div className="flex items-center space-x-2">
                        <button
                            disabled={page === 1}
                            onClick={() => setPage(p => p - 1)}
                            className="p-1.5 rounded-lg border border-gray-200 disabled:opacity-40 cursor-pointer"
                        >
                            <ChevronLeft size={16} />
                        </button>
                        <button
                            disabled={page === meta.last_page}
                            onClick={() => setPage(p => p + 1)}
                            className="p-1.5 rounded-lg border border-gray-200 disabled:opacity-40 cursor-pointer"
                        >
                            <ChevronRight size={16} />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}