"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

interface Result {
  id: number;
  employee_name: string;
  avg_salary: number;
  contribution_base: number;
  company_fee: number;
}

export default function ResultsPage() {
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchResults();
  }, []);

  const fetchResults = async () => {
    if (!supabase) {
      setError("Supabase 未配置，请检查环境变量");
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("results")
        .select("*")
        .order("id", { ascending: true });

      if (error) throw error;
      setResults(data || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center">加载中...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <a href="/" className="text-blue-600 hover:underline">&larr; 返回首页</a>
        </div>

        <h1 className="text-2xl font-bold text-gray-800 mb-8">计算结果</h1>

        {error && (
          <div className="bg-red-100 text-red-800 p-4 rounded-md mb-4">
            加载失败: {error}
          </div>
        )}

        {results.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center text-gray-600">
            暂无计算结果，请先{" "}
            <a href="/upload" className="text-blue-600 hover:underline">上传数据并执行计算</a>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                    员工姓名
                  </th>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-gray-700">
                    年度月平均工资
                  </th>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-gray-700">
                    最终缴费基数
                  </th>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-gray-700">
                    公司缴纳金额
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {results.map((item, index) => (
                  <tr key={item.id} className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                    <td className="px-6 py-4 text-sm text-gray-800">
                      {item.employee_name}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 text-right">
                      ¥{item.avg_salary.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 text-right">
                      ¥{item.contribution_base.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-800 font-medium text-right">
                      ¥{item.company_fee.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}