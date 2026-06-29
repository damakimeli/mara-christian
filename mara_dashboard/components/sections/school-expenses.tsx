'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { TrendingDown } from 'lucide-react';

const expenseCategories = [
  { name: 'Bulk Shopping', color: 'bg-yellow-100 text-yellow-800' },
  { name: 'Gas', color: 'bg-blue-100 text-blue-800' },
  { name: 'Salaries/Deductions', color: 'bg-red-100 text-red-800' },
  { name: 'Internet', color: 'bg-purple-100 text-purple-800' },
  { name: 'School Supplies', color: 'bg-green-100 text-green-800' },
  { name: 'Transportation', color: 'bg-orange-100 text-orange-800' },
  { name: 'Maintenance', color: 'bg-gray-100 text-gray-800' },
  { name: 'Kitchen Supplies', color: 'bg-pink-100 text-pink-800' },
];

const expenseData = {
  'Bulk Shopping': { term1: 450000, term2: 480000, term3: 520000 },
  'Gas': { term1: 120000, term2: 120000, term3: 150000 },
  'Salaries/Deductions': { term1: 2500000, term2: 2500000, term3: 2500000 },
  'Internet': { term1: 45000, term2: 45000, term3: 45000 },
  'School Supplies': { term1: 280000, term2: 300000, term3: 320000 },
  'Transportation': { term1: 350000, term2: 350000, term3: 400000 },
  'Maintenance': { term1: 600000, term2: 700000, term3: 800000 },
  'Kitchen Supplies': { term1: 1200000, term2: 1250000, term3: 1300000 },
};

export default function SchoolExpensesSection() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const calculateTotals = (term: 'term1' | 'term2' | 'term3') => {
    return Object.values(expenseData).reduce((sum, data) => sum + data[term], 0);
  };

  const term1Total = calculateTotals('term1');
  const term2Total = calculateTotals('term2');
  const term3Total = calculateTotals('term3');
  const annualTotal = term1Total + term2Total + term3Total;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-card p-6 border border-border">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-muted-foreground">Term 1 Expenses</p>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </div>
          <p className="text-2xl font-bold text-foreground">₦{(term1Total / 1000000).toFixed(2)}M</p>
        </Card>
        <Card className="bg-card p-6 border border-border">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-muted-foreground">Term 2 Expenses</p>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </div>
          <p className="text-2xl font-bold text-foreground">₦{(term2Total / 1000000).toFixed(2)}M</p>
        </Card>
        <Card className="bg-card p-6 border border-border">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-muted-foreground">Term 3 Expenses</p>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </div>
          <p className="text-2xl font-bold text-foreground">₦{(term3Total / 1000000).toFixed(2)}M</p>
        </Card>
        <Card className="bg-card p-6 border border-border">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-muted-foreground">Annual Total</p>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </div>
          <p className="text-2xl font-bold text-foreground">₦{(annualTotal / 1000000).toFixed(2)}M</p>
        </Card>
      </div>

      <Card className="bg-card p-6 border border-border">
        <h4 className="text-lg font-semibold text-foreground mb-6">Expenses by Category</h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {expenseCategories.map((category) => {
            const data = expenseData[category.name as keyof typeof expenseData];
            const categoryTotal = data.term1 + data.term2 + data.term3;

            return (
              <div
                key={category.name}
                onClick={() => setSelectedCategory(selectedCategory === category.name ? null : category.name)}
                className={`p-4 rounded-lg border cursor-pointer transition-all ${
                  selectedCategory === category.name
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-primary'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className={`px-3 py-1 rounded text-xs font-semibold ${category.color}`}>
                    {category.name}
                  </div>
                  <p className="font-semibold text-foreground">₦{(categoryTotal / 1000000).toFixed(2)}M</p>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <p className="text-muted-foreground">T1</p>
                    <p className="font-medium text-foreground">₦{(data.term1 / 1000).toFixed(0)}K</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">T2</p>
                    <p className="font-medium text-foreground">₦{(data.term2 / 1000).toFixed(0)}K</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">T3</p>
                    <p className="font-medium text-foreground">₦{(data.term3 / 1000).toFixed(0)}K</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {selectedCategory && (
        <Card className="bg-card p-6 border border-border">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-lg font-semibold text-foreground">
              {selectedCategory} - Detailed Breakdown
            </h4>
            <button
              onClick={() => setSelectedCategory(null)}
              className="text-muted-foreground hover:text-foreground"
            >
              ✕
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-semibold text-foreground">Term</th>
                  <th className="text-right py-3 px-4 font-semibold text-foreground">Amount</th>
                  <th className="text-right py-3 px-4 font-semibold text-foreground">% of Total</th>
                </tr>
              </thead>
              <tbody>
                {['term1', 'term2', 'term3'].map((term, idx) => {
                  const categoryData = expenseData[selectedCategory as keyof typeof expenseData];
                  const amount = categoryData[term as keyof typeof categoryData];
                  const termTotal = calculateTotals(term as 'term1' | 'term2' | 'term3');
                  const percentage = ((amount / termTotal) * 100).toFixed(1);

                  return (
                    <tr key={term} className="border-b border-border hover:bg-secondary transition-colors">
                      <td className="py-3 px-4 font-medium text-foreground">Term {idx + 1}</td>
                      <td className="py-3 px-4 text-right text-foreground">₦{(amount / 1000000).toFixed(2)}M</td>
                      <td className="py-3 px-4 text-right text-muted-foreground">{percentage}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Card className="bg-card p-6 border border-border">
        <h4 className="text-lg font-semibold text-foreground mb-4">Key Insights</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-secondary rounded-lg">
            <p className="text-sm text-muted-foreground mb-2">Highest Expense Category</p>
            <p className="text-lg font-semibold text-foreground">Salaries/Deductions</p>
            <p className="text-xs text-muted-foreground mt-2">₦7,500,000 (68% of annual budget)</p>
          </div>
          <div className="p-4 bg-secondary rounded-lg">
            <p className="text-sm text-muted-foreground mb-2">Average Monthly Expenses</p>
            <p className="text-lg font-semibold text-foreground">₦{((annualTotal / 12) / 1000000).toFixed(2)}M</p>
            <p className="text-xs text-muted-foreground mt-2">Based on annual total</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
