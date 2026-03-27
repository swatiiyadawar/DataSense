import React, { useState, useMemo } from 'react';
import { Loader2, ShieldCheck, Trash2, Zap } from 'lucide-react';
import type { InsightData } from '../App';
import axios from 'axios';

interface DataTransformationProps {
    data: InsightData;
    onUpdate: (newData: InsightData) => void;
}

type Transformation = 'remove_duplicates' | 'remove_outliers';

export default function DataTransformation({ data, onUpdate }: DataTransformationProps) {
    const [loading, setLoading] = useState<Transformation | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [outlierColumn, setOutlierColumn] = useState<string>('');

    const numericColumns = useMemo(() => {
        return Object.entries(data.column_meta)
            .filter(([, meta]) => meta.type === 'numeric' || meta.type.startsWith('int') || meta.type.startsWith('float'))
            .map(([col]) => col);
    }, [data.column_meta]);

    // Set default column for outlier removal
    useState(() => {
        if (numericColumns.length > 0) {
            setOutlierColumn(numericColumns[0]);
        }
    });

    const applyTransformation = async (transformation: Transformation, params?: Record<string, any>) => {
        setLoading(transformation);
        setError(null);
        try {
            const response = await axios.post(`http://localhost:8000/api/transform/${transformation}`, {
                file_id: data.file_id,
                ...params
            });
            onUpdate(response.data);
        } catch (err: any) {
            setError(err.response?.data?.detail || `Failed to apply ${transformation}.`);
        } finally {
            setLoading(null);
        }
    };

    const originalRowCount = data.original_data?.length || 0;

    return (
        <div className="p-6 md:p-8 h-full overflow-y-auto">
            <div className="max-w-4xl mx-auto">
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Data Transformation Toolkit</h1>
                    <p className="text-gray-500 dark:text-gray-400">
                        Clean and prepare your data before analysis. Changes made here will reflect across your entire dashboard.
                    </p>
                </div>

                <div className="space-y-6">
                    {/* Remove Duplicates */}
                    <div className="bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700/50 rounded-lg p-6">
                        <div className="flex items-start">
                            <div className="flex-shrink-0">
                                <Trash2 className="h-6 w-6 text-indigo-500" />
                            </div>
                            <div className="ml-4 flex-1">
                                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Remove Duplicate Rows</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                    Scans the dataset and removes any rows that are exact copies of another row.
                                </p>
                                <div className="mt-4">
                                    <button
                                        onClick={() => applyTransformation('remove_duplicates')}
                                        disabled={loading !== null}
                                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {loading === 'remove_duplicates' ? (
                                            <>
                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                Processing...
                                            </>
                                        ) : (
                                            'Apply Transformation'
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Remove Outliers */}
                    <div className="bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700/50 rounded-lg p-6">
                        <div className="flex items-start">
                            <div className="flex-shrink-0">
                                <Zap className="h-6 w-6 text-amber-500" />
                            </div>
                            <div className="ml-4 flex-1">
                                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Remove Outliers</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                    Removes rows with outlier values in a specific numeric column using the IQR method.
                                </p>
                                <div className="mt-4 flex items-center gap-4">
                                    <select
                                        value={outlierColumn}
                                        onChange={(e) => setOutlierColumn(e.target.value)}
                                        disabled={loading !== null || numericColumns.length === 0}
                                        className="block w-full max-w-xs pl-3 pr-10 py-2 text-base border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200"
                                    >
                                        {numericColumns.length > 0 ? (
                                            numericColumns.map(col => <option key={col} value={col}>{col}</option>)
                                        ) : (
                                            <option>No numeric columns found</option>
                                        )}
                                    </select>
                                    <button
                                        onClick={() => applyTransformation('remove_outliers', { column: outlierColumn })}
                                        disabled={loading !== null || !outlierColumn}
                                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-amber-600 hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {loading === 'remove_outliers' ? (
                                            <>
                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                Processing...
                                            </>
                                        ) : (
                                            'Remove Outliers'
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>

                <div className="mt-8 text-center text-sm text-gray-400 dark:text-gray-500">
                    <p>Original row count: {originalRowCount}</p>
                </div>
            </div>
        </div>
    );
}
