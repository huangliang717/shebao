import { supabase } from './supabase';

interface Result {
  employee_name: string;
  avg_salary: number;
  contribution_base: number;
  company_fee: number;
}

// 执行核心计算逻辑
export async function executeCalculation(cityName: string = '海口'): Promise<boolean> {
  if (!supabase) {
    console.error('Supabase not configured');
    return false;
  }

  try {
    // 1. 读取工资数据
    const { data: salaries, error: salariesError } = await supabase
      .from('salaries')
      .select('*');
    if (salariesError) throw salariesError;

    if (!salaries || salaries.length === 0) {
      console.log('No salary data found');
      return false;
    }

    // 2. 按员工姓名分组，计算年度月平均工资
    const salaryMap = new Map<string, number[]>();
    salaries.forEach((s: any) => {
      if (!salaryMap.has(s.employee_name)) {
        salaryMap.set(s.employee_name, []);
      }
      salaryMap.get(s.employee_name)!.push(s.salary_amount);
    });

    // 计算每个员工的平均工资
    const employeeAvgSalaries: { name: string; avg: number }[] = [];
    salaryMap.forEach((amounts, name) => {
      const avg = amounts.reduce((a, b) => a + b, 0) / amounts.length;
      employeeAvgSalaries.push({ name, avg });
    });

    // 3. 获取城市标准
    const { data: cities, error: citiesError } = await supabase
      .from('cities')
      .select('*')
      .eq('city_name', cityName)
      .single();
    if (citiesError) throw citiesError;

    if (!cities) {
      console.log(`City ${cityName} not found`);
      return false;
    }

    // 4 & 5 & 6. 计算并存储结果
    const results: Result[] = employeeAvgSalaries.map(({ name, avg }) => {
      // 确定缴费基数
      let contribution_base: number;
      if (avg < cities.base_min) {
        contribution_base = cities.base_min;
      } else if (avg > cities.base_max) {
        contribution_base = cities.base_max;
      } else {
        contribution_base = avg;
      }

      // 计算公司缴纳金额
      const company_fee = contribution_base * cities.rate;

      return {
        employee_name: name,
        avg_salary: Math.round(avg * 100) / 100,
        contribution_base: Math.round(contribution_base * 100) / 100,
        company_fee: Math.round(company_fee * 100) / 100,
      };
    });

    // 清空并插入结果
    const { error: deleteResultsError } = await supabase.from('results').delete().neq('id', 0);
    if (deleteResultsError) throw deleteResultsError;

    const { error: insertResultsError } = await supabase.from('results').insert(results);
    if (insertResultsError) throw insertResultsError;

    console.log('Calculation completed successfully');
    return true;
  } catch (error) {
    console.error('Calculation failed:', error);
    return false;
  }
}