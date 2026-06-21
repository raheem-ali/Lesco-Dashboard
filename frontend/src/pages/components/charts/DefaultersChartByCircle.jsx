import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from 'recharts';
import api from '../../../api'; // adjust this path to wherever your api.js actually lives

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload || !payload.length) return null;
    return (
        <div className="bg-white rounded-xl border border-gray-100 shadow-lg px-3 py-2.5">
            <p className="text-slate-800 text-xs font-bold mb-1.5">{label}</p>
            {payload.map((item) => (
                <div key={item.dataKey} className="flex items-center justify-between gap-4 text-xs">
                    <div className="flex items-center space-x-1.5">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="text-gray-500 font-medium">
                            {item.dataKey === 'consumers' ? 'Consumers' : 'Cash Outstanding'}
                        </span>
                    </div>
                    <span className="text-slate-800 font-bold">
                        {item.dataKey === 'consumers'
                            ? item.value.toLocaleString()
                            : `Rs ${item.value.toLocaleString()}M`}
                    </span>
                </div>
            ))}
        </div>
    );
};

export default function DefaultersChartByCircle() {
    const [chartData, setChartData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        api.get('/dashboard/summary')
            .then(response => {
                if (response.data.success && response.data.circle_data) {
                    // Transform live backend data to fit the chart's structural keys
                    const transformed = response.data.circle_data.map(circle => ({
                        // Shortens "SE 1st Circle" to "SE 1st" for cleaner axis space labels
                        name: circle.name.replace(" Circle", ""),
                        consumers: circle.defaulters_count,
                        // Convert currency into Millions (M) to match graph axis scaling rules
                        cashOutstanding: parseFloat((parseFloat(circle.total_outstanding) / 1000000).toFixed(1))
                    }));
                    setChartData(transformed);
                } else {
                    setError("Failed to resolve circle matrix.");
                }
                setLoading(false);
            })
            .catch(err => {
                console.log(err);
                setError("Error establishing database sync link.");
                setLoading(false);
            });
    }, []);

    if (loading) {
        return (
            <div className="w-full bg-white rounded-2xl border border-gray-100 p-6 shadow-sm flex items-center justify-center h-72">
                <p className="text-xs font-bold text-gray-400 tracking-widest animate-pulse">
                    LOADING CIRCLE COMPARATIVES...
                </p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="w-full bg-white rounded-2xl border border-gray-100 p-6 shadow-sm flex items-center justify-center h-72 text-red-500 text-xs font-semibold">
                {error}
            </div>
        );
    }

    return (
        <div className="bg-slate-50 flex flex-col justify-start space-y-6">

            <div className="w-full bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">

                <div className="flex items-start justify-between mb-6">
                    <div>
                        <h3 className="text-slate-900 font-bold text-base">
                            Defaulters by Circle
                        </h3>
                        <p className="text-gray-400 text-xs font-medium mt-0.5">
                            Consumers &amp; cash outstanding by circle
                        </p>
                    </div>
                </div>

                <div className="w-full h-72">
                    <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                        <BarChart data={chartData} barGap={4} margin={{ top: 0, right: -10, left: -16, bottom: 0 }}>
                            <CartesianGrid vertical={false} stroke="#F1F5F9" strokeDasharray="3 3" />
                            <XAxis
                                dataKey="name"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#94A3B8', fontSize: 11, fontWeight: 600 }}
                                dy={8}
                            />
                            <YAxis
                                yAxisId="left"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#94A3B8', fontSize: 11, fontWeight: 600 }}
                            />
                            <YAxis
                                yAxisId="right"
                                orientation="right"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#94A3B8', fontSize: 11, fontWeight: 600 }}
                            />
                            <Tooltip
                                content={<CustomTooltip />}
                                cursor={{ fill: '#F8FAFC' }}
                            />
                            <Bar yAxisId="left" dataKey="consumers" fill="#34D399" radius={[4, 4, 0, 0]} maxBarSize={28} />
                            <Bar yAxisId="right" dataKey="cashOutstanding" fill="#A7F3D0" radius={[4, 4, 0, 0]} maxBarSize={28} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                <div className="flex items-center justify-center gap-6 mt-2">
                    <div className="flex items-center space-x-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: '#34D399' }} />
                        <span className="text-gray-500 text-xs font-semibold">Consumers</span>
                    </div>
                    <div className="flex items-center space-x-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: '#A7F3D0' }} />
                        <span className="text-gray-500 text-xs font-semibold">Cash Outstanding</span>
                    </div>
                </div>

            </div>
        </div>
    );
}