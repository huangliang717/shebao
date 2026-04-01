"use client";

import { useState } from "react";
import * as XLSX from "xlsx";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { executeCalculation } from "@/lib/calculation";

export default function UploadPage() {
  const [uploading, setUploading] = useState(false);
  const [calculating, setCalculating] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // 解析并上传 Excel 文件
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, tableName: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!supabase) {
      setMessage({ type: "error", text: "Supabase 未配置，请检查环境变量" });
      return;
    }

    setUploading(true);
    setMessage(null);

    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const sheetName = workbook.SheetNames[0];
      const jsonData = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

      if (jsonData.length === 0) {
        throw new Error("Excel 文件为空");
      }

      // 清空表
      const { error: deleteError } = await supabase.from(tableName).delete().neq("id", 0);
      if (deleteError) throw deleteError;

      // 插入数据
      const { error: insertError } = await supabase.from(tableName).insert(jsonData);
      if (insertError) throw insertError;

      setMessage({ type: "success", text: `${tableName} 表数据上传成功！` });
    } catch (error: any) {
      setMessage({ type: "error", text: `上传失败: ${error.message}` });
    } finally {
      setUploading(false);
      // 清空 input
      e.target.value = "";
    }
  };

  // 执行计算
  const handleCalculate = async () => {
    setCalculating(true);
    setMessage(null);

    try {
      const success = await executeCalculation("海口");
      if (success) {
        setMessage({ type: "success", text: "计算完成，结果已存储！" });
      } else {
        setMessage({ type: "error", text: "计算失败，请检查数据是否已上传" });
      }
    } catch (error: any) {
      setMessage({ type: "error", text: `计算失败: ${error.message}` });
    } finally {
      setCalculating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <a href="/" className="text-blue-600 hover:underline">&larr; 返回首页</a>
        </div>

        <h1 className="text-2xl font-bold text-gray-800 mb-8">数据上传与操作</h1>

        {/* 上传数据区域 */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">上传数据</h2>

          <div className="space-y-4">
            {/* Cities 文件上传 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                城市社保标准 (cities.xlsx)
              </label>
              <input
                type="file"
                accept=".xlsx,.xls"
                onChange={(e) => handleFileUpload(e, "cities")}
                disabled={uploading}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
            </div>

            {/* Salaries 文件上传 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                员工工资数据 (salaries.xlsx)
              </label>
              <input
                type="file"
                accept=".xlsx,.xls"
                onChange={(e) => handleFileUpload(e, "salaries")}
                disabled={uploading}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
            </div>
          </div>
        </div>

        {/* 执行计算区域 */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">执行计算</h2>
          <button
            onClick={handleCalculate}
            disabled={calculating}
            className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {calculating ? "计算中..." : "执行计算并存储结果"}
          </button>
        </div>

        {/* 消息提示 */}
        {message && (
          <div
            className={`p-4 rounded-md ${
              message.type === "success"
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800"
            }`}
          >
            {message.text}
          </div>
        )}
      </div>
    </div>
  );
}