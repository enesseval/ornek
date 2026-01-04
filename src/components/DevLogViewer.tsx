import { ChevronDown, ChevronRight, Terminal, Trash2, X } from 'lucide-react-native';
import React, { useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useDevLogStore } from '../store/dev-log-store';

export const DevLogViewer = ({ visible, onClose }: { visible: boolean, onClose: () => void }) => {
    const { logs, clearLogs } = useDevLogStore();
    const [selectedLogId, setSelectedLogId] = useState<string | null>(null);

    const toggleLog = (id: string) => {
        setSelectedLogId(selectedLogId === id ? null : id);
    };

    return (
        <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
            <View style={styles.container}>
                <View style={styles.header}>
                    <View style={styles.titleRow}>
                        <Terminal size={20} color="#333" />
                        <Text style={styles.title}>Dev Logs</Text>
                    </View>
                    <View style={styles.actions}>
                        <TouchableOpacity onPress={clearLogs} style={styles.iconBtn}>
                            <Trash2 size={20} color="#EF4444" />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={onClose} style={styles.iconBtn}>
                            <X size={24} color="#333" />
                        </TouchableOpacity>
                    </View>
                </View>

                <ScrollView style={styles.content}>
                    {logs.length === 0 ? (
                        <Text style={styles.emptyText}>No logs yet.</Text>
                    ) : (
                        logs.map(log => (
                            <View key={log.id} style={styles.logItem}>
                                <TouchableOpacity
                                    style={[styles.logHeader, log.type === 'error' && styles.errorHeader]}
                                    onPress={() => toggleLog(log.id)}
                                >
                                    <View style={styles.logInfo}>
                                        {selectedLogId === log.id ? <ChevronDown size={16} color="#666" /> : <ChevronRight size={16} color="#666" />}
                                        <Text style={[styles.logType, log.type === 'error' && styles.errorText]}>
                                            {log.type.toUpperCase()}
                                        </Text>
                                        {log.model && <Text style={styles.modelTag}>{log.model}</Text>}
                                        <Text style={styles.time}>
                                            {new Date(log.timestamp).toLocaleTimeString()}
                                        </Text>
                                    </View>
                                </TouchableOpacity>

                                {selectedLogId === log.id && (
                                    <View style={styles.logBody}>
                                        <Text style={styles.jsonText}>
                                            {JSON.stringify(log.data, null, 2)}
                                        </Text>
                                    </View>
                                )}
                            </View>
                        ))
                    )}
                </ScrollView>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F3F4F6',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        backgroundColor: 'white',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#111827',
    },
    actions: {
        flexDirection: 'row',
        gap: 16,
    },
    iconBtn: {
        padding: 4,
    },
    content: {
        flex: 1,
        padding: 16,
    },
    emptyText: {
        textAlign: 'center',
        marginTop: 40,
        color: '#9CA3AF',
    },
    logItem: {
        marginBottom: 8,
        backgroundColor: 'white',
        borderRadius: 8,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    logHeader: {
        padding: 12,
        backgroundColor: 'white',
    },
    errorHeader: {
        backgroundColor: '#FEF2F2',
    },
    logInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    logType: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#374151',
        width: 70,
    },
    errorText: {
        color: '#DC2626',
    },
    modelTag: {
        fontSize: 10,
        backgroundColor: '#DBEAFE',
        color: '#1E40AF',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
    },
    time: {
        fontSize: 12,
        color: '#9CA3AF',
        marginLeft: 'auto',
    },
    logBody: {
        padding: 12,
        backgroundColor: '#111827',
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
    },
    jsonText: {
        fontFamily: 'monospace',
        fontSize: 12,
        color: '#10B981',
    },
});
