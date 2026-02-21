import { supabase } from '@/lib/supabase';
import { AnalysisResult } from '@/types/analysis';

export const analyzeContent = async (
    content: string,
    metadata: any,
    contentType: string
): Promise<AnalysisResult> => {
    try {
        const { data, error } = await supabase.functions.invoke('analyze-content', {
            body: {
                content,
                metadata,
                content_type: contentType,
            },
        });

        if (error) {
            console.error('Error invoking analyze-content:', error);
            if (error instanceof Error) {
                console.error('Error message:', error.message);
                console.error('Error stack:', error.stack);
                // @ts-ignore
                if (error.context) {
                    // @ts-ignore
                    console.error('Error context:', JSON.stringify(error.context));

                    // Supabase FunctionsHttpError context is often the Response object itself
                    // @ts-ignore
                    const response = error.context;
                    if (response && typeof response.text === 'function') {
                        try {
                            const text = await response.text();
                            console.error('Error response body:', text);
                        } catch (readErr) {
                            console.error('Error reading response body:', readErr);
                        }
                    }
                }
            }
            throw error;
        }

        return data as AnalysisResult;
    } catch (error) {
        console.error('Failed to analyze content:', error);
        throw error;
    }
};
