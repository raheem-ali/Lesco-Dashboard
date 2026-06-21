import { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import api from '../../../api';

export default function DefaultersChart() {
    const [active_tab, setActiveTab] = useState('Tariff');
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState(null);

    const colors = {
        Private: '#34D399', Govt: '#3B82F6',
        Disconnected: '#EF4444', Active: '#10B981',
        DOM: '#10B981', IND: '#F59E0B', AGRI: '#3B82F6', OTHER: '#A78BFA', COM: '#EF4444',
    };

    useEffect(() => {
        api.get('/dashboard/summary')
            .then(res => {
                if (res.data.success) {
                    setData(res.data);
                } else {
                    setErr('Could not load dashboard data');
                }
                setLoading(false);
            })
            .catch(e => {
                console.log(e);
                setErr('Server connection failed');
                setLoading(false);
            });
    }, []);

    if (loading) {
        return (
            <div className="w-full bg-white rounded-2xl border border-gray-100 p-6 shadow-sm flex items-center justify-center h-56">
                <p className="text-xs font-bold text-gray-400 tracking-widest animate-pulse">Loading...</p>
            </div>
        );
    }

    if (err) {
        return (
            <div className="w-full bg-white rounded-2xl border border-gray-100 p-6 shadow-sm flex items-center justify-center h-56 text-red-500 text-xs font-semibold">
                {err}
            </div>
        );
    }

    const { summary, type_breakdown, status_breakdown, tariff_breakdown } = data;

    const get_dataset = () => {
        const tot = summary.total_defaulters || 0;
        const calcRatio = (arr, key) =>
            (arr || []).map(it => ({
                label: it[key],
                count: it.count,
                ratio: tot > 0 ? ((it.count / tot) * 100).toFixed(1) : '0.0',
            }));

        if (active_tab === 'Type') return calcRatio(type_breakdown, 'type');
        if (active_tab === 'Status') return calcRatio(status_breakdown, 'status');
        return calcRatio(tariff_breakdown, 'tariff');
    };

    const curr_data = get_dataset();

    const Custom_Tip = ({ active, payload }) => {
        if (!active || !payload || !payload.length) return null;
        const it = payload[0].payload;
        return (
            <div className="bg-white rounded-xl border border-gray-100 shadow-lg px-3 py-2.5">
                <div className="flex items-center space-x-1.5 mb-1">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: colors[it.label] || '#CBD5E1' }} />
                    <span className="text-slate-800 text-xs font-bold">{it.label}</span>
                </div>
                <p className="text-gray-500 text-xs">
                    {it.count.toLocaleString()} <span className="text-slate-800 font-bold">({it.ratio}%)</span>
                </p>
            </div>
        );
    };

    return (
        <div className="bg-slate-50 flex flex-col justify-start space-y-6">
            <div className="w-full bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">

                <div className="flex bg-gray-100 p-1 rounded-xl mb-6">
                    {['Tariff', 'Status', 'Type'].map((t) => (
                        <button
                            key={t}
                            onClick={() => setActiveTab(t)}
                            className={`flex-1 text-center py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                                active_tab === t
                                    ? 'bg-white text-slate-900 shadow-sm'
                                    : 'text-gray-400 hover:text-slate-600'
                            }`}
                        >
                            {t}
                        </button>
                    ))}
                </div>

                <h4 className="text-gray-400 font-bold text-xs tracking-widest uppercase mb-4">
                    Defaulters by {active_tab}
                </h4>

                <div className="flex items-center justify-between">
                    <div className="w-1/2 h-36 min-w-[150px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={curr_data}
                              innerRadius={42}
                              outerRadius={56}
                              paddingAngle={3}
                              dataKey="count"
                            >
                              {curr_data.map((it) => (
                                <Cell key={`slice-${it.label}`} fill={colors[it.label] || '#CBD5E1'} />
                              ))}
                            </Pie>
                            <Tooltip content={Custom_Tip} />
                          </PieChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="w-1/2 space-y-2.5 pl-4">
                        {curr_data.map((it) => (
                            <div key={it.label} className="flex items-center justify-between text-xs font-semibold">
                                <div className="flex items-center space-x-2">
                                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: colors[it.label] || '#CBD5E1' }} />
                                    <span className="text-gray-500 truncate">{it.label}</span>
                                </div>
                                <span className="text-slate-800 font-bold">{it.ratio}%</span>
                            </div>
                        ))}
                        <div className="border-t border-gray-100 pt-2 mt-2">
                            <p className="text-xs text-gray-400 font-semibold">
                                Total: {summary.total_defaulters.toLocaleString()}
                            </p>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}