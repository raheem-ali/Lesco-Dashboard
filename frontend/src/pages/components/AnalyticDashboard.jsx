import DefaultersChart from "./charts/DefaultersChart";
import DefaultersChartByCircle from "./charts/DefaultersChartByCircle";

export default function AnalyticDashboard() {
    return (
        <div className="bg-slate-50 grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            <DefaultersChart />
            <div className="lg:col-span-2">
                <DefaultersChartByCircle />
            </div>
        </div>
    );
}