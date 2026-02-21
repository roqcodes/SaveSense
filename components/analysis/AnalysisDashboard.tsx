import AnalysisCard from '@/components/analysis/AnalysisCard';
import { AnalysisResult } from '@/types/analysis';
import React, { useMemo } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';

interface AnalysisDashboardProps {
    data: AnalysisResult[];
    onRefresh?: () => void;
    refreshing?: boolean;
}

const AnalysisDashboard: React.FC<AnalysisDashboardProps> = ({ data, onRefresh, refreshing = false }) => {

    const sortedData = useMemo(() => {
        return [...data].sort((a, b) => {
            // ... sorting logic ...
            if (a.time_sensitive.is_time_sensitive && !b.time_sensitive.is_time_sensitive) return -1;
            if (!a.time_sensitive.is_time_sensitive && b.time_sensitive.is_time_sensitive) return 1;

            if (a.time_sensitive.is_time_sensitive && b.time_sensitive.is_time_sensitive) {
                const dateA = a.time_sensitive.deadline || a.time_sensitive.start_date;
                const dateB = b.time_sensitive.deadline || b.time_sensitive.start_date;
                if (dateA && dateB) {
                    return new Date(dateA).getTime() - new Date(dateB).getTime();
                }
            }

            if (a.priority_score !== b.priority_score) {
                return b.priority_score - a.priority_score;
            }

            return 0;
        });
    }, [data]);

    return (
        <View style={styles.container}>
            <FlatList
                data={sortedData}
                keyExtractor={(item, index) => index.toString()}
                renderItem={({ item }) => <AnalysisCard analysis={item} />}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    onRefresh ? (
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            colors={['#4285F4']}
                        />
                    ) : undefined
                }
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F7F8FA',
    },
    listContent: {
        padding: 16,
        paddingBottom: 40,
    },
});

export default AnalysisDashboard;
