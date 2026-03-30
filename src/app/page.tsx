import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-12">五险一金计算器</h1>

      <div className="flex flex-col sm:flex-row gap-8">
        {/* 数据上传卡片 */}
        <Link
          href="/upload"
          className="w-64 p-8 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow cursor-pointer border border-gray-200"
        >
          <div className="text-center">
            <div className="text-4xl mb-4">📤</div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">数据上传</h2>
            <p className="text-gray-600 text-sm">上传Excel数据并执行计算</p>
          </div>
        </Link>

        {/* 结果查询卡片 */}
        <Link
          href="/results"
          className="w-64 p-8 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow cursor-pointer border border-gray-200"
        >
          <div className="text-center">
            <div className="text-4xl mb-4">📊</div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">结果查询</h2>
            <p className="text-gray-600 text-sm">查看员工社保计算结果</p>
          </div>
        </Link>
      </div>
    </div>
  );
}