import AppBarChart from "@/components/admin/dashboard/AppBarChart";
import AppLineChart from "@/components/admin/dashboard/AppLineChart";
import AppPieChart from "@/components/admin/dashboard/AppPieChart";
import CardList from "@/components/admin/dashboard/CardList";
import TodoList from "@/components/admin/dashboard/ToDoList";

function page() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-4 gap-4">
      <div className="bg-transparent shadow-xl p-4 rounded-lg lg:col-span-2 xl:col-span-1 2xl:col-span-2"><AppBarChart/></div>
      <div className="bg-transparent shadow-xl p-4 rounded-lg"><CardList type="services"/></div>
      <div className="bg-transparent shadow-xl p-4 rounded-lg"><AppPieChart /></div>
      <div className="bg-transparent shadow-xl p-4 rounded-lg"><TodoList/></div>
      <div className="bg-transparent shadow-xl p-4 rounded-lg lg:col-span-2 xl:col-span-1 2xl:col-span-2"><AppLineChart/></div>
      <div className="bg-transparent shadow-xl p-4 rounded-lg"><CardList type="appointments"/></div>
    </div>
  );
}
export default page