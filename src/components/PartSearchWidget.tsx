import { useState, useEffect, useRef, useMemo } from 'react';
import { getCollection, addDocument, getDocument, setDocumentWithId } from '@/lib/firebase/api';
import type { Material } from '@/pages/Materials';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Search, Copy, Check, Move, X, ListPlus, Trash2, Pencil } from 'lucide-react';

export default function PartSearchWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const widgetRef = useRef<HTMLDivElement>(null);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [searchName, setSearchName] = useState('');
  const [results, setResults] = useState<Material[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  
  // Dragging state
  const [pos, setPos] = useState({ x: 20, y: 100 });
  const [isDragging, setIsDragging] = useState(false);
  const [rel, setRel] = useState({ x: 0, y: 0 });

  // Import to Defective Form state
  const [formId, setFormId] = useState('');
  const [formDate, setFormDate] = useState(new Date().toISOString().split('T')[0]);
  const [quantity, setQuantity] = useState<number | ''>('');
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [workOrder, setWorkOrder] = useState('');
  const [workOrderQuantity, setWorkOrderQuantity] = useState<number | ''>('');
  const [isManualWorkOrder, setIsManualWorkOrder] = useState(false);
  
  const [condition, setCondition] = useState('');
  const [phrases, setPhrases] = useState<string[]>([]);
  const [showPhrases, setShowPhrases] = useState(false);
  const [newPhrase, setNewPhrase] = useState('');
  const [editingPhraseIndex, setEditingPhraseIndex] = useState<number | null>(null);
  const [editPhraseText, setEditPhraseText] = useState('');
  const [existingDefects, setExistingDefects] = useState<any[]>([]);

  const savePhrases = async (newPhrases: string[]) => {
    setPhrases(newPhrases);
    await setDocumentWithId('settings', 'defectivePhrases', { phrases: newPhrases });
  };

  const addPhrase = () => {
    if (newPhrase.trim() && !phrases.includes(newPhrase.trim())) {
      savePhrases([...phrases, newPhrase.trim()]);
      setNewPhrase('');
    }
  };

  const handleSaveEditPhrase = async () => {
    if (editingPhraseIndex === null || !editPhraseText.trim()) return;
    if (phrases[editingPhraseIndex] === editPhraseText.trim()) {
      setEditingPhraseIndex(null);
      return;
    }
    const updated = [...phrases];
    updated[editingPhraseIndex] = editPhraseText.trim();
    await savePhrases(updated);
    setEditingPhraseIndex(null);
  };

  const handleDeletePhrase = async (index: number) => {
    if (confirm('確定要刪除這筆常用內容嗎？')) {
      const updated = phrases.filter((_, i) => i !== index);
      await savePhrases(updated);
    }
  };

  const availableWorkOrders = useMemo(() => {
    if (!formId) return [];
    const items = existingDefects.filter(d => d.formId === formId && d.workOrder);
    const uniqueWOs = Array.from(new Set(items.map(d => d.workOrder)));
    return uniqueWOs.map(wo => {
      const match = items.find(d => d.workOrder === wo);
      return { 
        workOrder: wo, 
        quantity: match?.workOrderQuantity || '',
        materialName: match?.materialName || ''
      };
    });
  }, [formId, existingDefects]);

  useEffect(() => {
    if (formId) {
      if (availableWorkOrders.length === 1) {
        setWorkOrder(availableWorkOrders[0].workOrder);
        setWorkOrderQuantity(availableWorkOrders[0].quantity);
        if (availableWorkOrders[0].materialName) {
          setSearchName(availableWorkOrders[0].materialName);
        }
        setIsManualWorkOrder(false);
      } else if (availableWorkOrders.length > 1) {
        if (!availableWorkOrders.find(w => w.workOrder === workOrder)) {
          setWorkOrder('');
          setWorkOrderQuantity('');
        }
        setIsManualWorkOrder(false);
      } else {
        setIsManualWorkOrder(true);
      }
    } else {
      setIsManualWorkOrder(true);
    }
  }, [formId, existingDefects]);

  useEffect(() => {
    // Load materials when widget is opened
    if (isOpen) {
      getCollection('materials').then((data) => {
        setMaterials(data as Material[]);
      });
      getDocument('settings', 'defectivePhrases').then(doc => {
        if (doc && (doc as any).phrases) setPhrases((doc as any).phrases);
      });
    }
  }, [isOpen]);

  useEffect(() => {
    getCollection('defects').then(d => setExistingDefects(d as any[]));
  }, [isOpen, importStatus]);

  useEffect(() => {
    const trimmed = formId.trim();
    if (trimmed && existingDefects.length > 0) {
      const matched = existingDefects.find(d => d.formId === trimmed);
      if (matched && matched.date) {
        setFormDate(matched.date);
      }
    }
  }, [formId, existingDefects]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('[role="listbox"]') || target.closest('[data-radix-popper-content-wrapper]')) {
        return;
      }
      if (isOpen && widgetRef.current && !widgetRef.current.contains(target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  useEffect(() => {
    if (!searchName.trim()) {
      setResults([]);
      return;
    }
    const term = searchName.trim().toLowerCase();
    const filtered = materials.filter(m => 
      m.partName?.toLowerCase().includes(term) || m.name.toLowerCase().includes(term)
    );
    setResults(filtered);
  }, [searchName, materials]);

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      setPos({
        x: e.pageX - rel.x,
        y: e.pageY - rel.y
      });
    };
    const onMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
    }
    return () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };
  }, [isDragging, rel]);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(text);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleImport = async (mat: Material) => {
    if (!formId.trim()) {
      setImportStatus('請輸入不良品單號！');
      return;
    }
    if (!formDate) {
      setImportStatus('請輸入日期！');
      return;
    }
    if (quantity === '' || quantity <= 0) {
      setImportStatus('請輸入不良品數量！');
      return;
    }

    try {
      const defects = await getCollection('defects') as any[];
      const existing = defects.find(d => d.formId === formId.trim());

      if (existing) {
        const newItem = {
          formId: existing.formId,
          date: existing.date,
          discoverer: existing.discoverer,
          materialId: mat.name,
          materialName: mat.partName || '',
          headType: mat.headType || '',
          category: mat.category || '未分類',
          condition: condition,
          quantity: quantity,
          workOrder: workOrder,
          workOrderQuantity: workOrderQuantity === '' ? 0 : workOrderQuantity,
          createdAt: new Date().toISOString()
        };
        await addDocument('defects', newItem);
        setImportStatus(`已將品號加入到不良品單 ${existing.formId} 中！`);
        window.dispatchEvent(new CustomEvent('defectImported', { detail: { formId: existing.formId, item: newItem } }));
      } else {
        const newItem = {
          formId: formId.trim(),
          date: formDate,
          materialId: mat.name,
          materialName: mat.partName || '',
          headType: mat.headType || '',
          category: mat.category || '未分類',
          condition: condition,
          quantity: quantity,
          workOrder: workOrder,
          workOrderQuantity: workOrderQuantity === '' ? 0 : workOrderQuantity,
          discoverer: '',
          createdAt: new Date().toISOString()
        };
        await addDocument('defects', newItem);
        setImportStatus(`已建立新單號 ${formId}！`);
        window.dispatchEvent(new CustomEvent('defectImported', { detail: { formId: formId.trim(), item: newItem } }));
      }
      
      window.dispatchEvent(new Event('defectsUpdated'));
      setTimeout(() => setImportStatus(null), 3000);
    } catch (error) {
      console.error(error);
      setImportStatus('匯入失敗！');
    }
  };

  const matchedDefects = existingDefects.filter(d => d.formId === formId.trim());

  if (!isOpen) {
    return (
      <div 
        className="fixed z-50 flex flex-col items-center justify-center bg-gradient-to-b from-[#6366f1] to-[#4338ca] hover:from-[#818cf8] hover:to-[#4f46e5] text-white shadow-[6px_8px_18px_-4px_rgba(67,56,202,0.45),inset_2px_2px_5px_rgba(255,255,255,0.45),inset_-2px_-3px_6px_rgba(30,27,75,0.35)] border-y-2 border-r-2 border-white/40 rounded-r-[22px] cursor-move transition-all"
        style={{ left: 0, top: pos.y, width: '44px', padding: '14px 4px' }}
        title="開啟品號查詢小工具"
        onMouseDown={(e) => {
          if ((e.target as HTMLElement).closest('.no-drag')) return;
          setIsDragging(true);
          setRel({ x: 0, y: e.pageY - pos.y }); // only drag Y when closed? Or let it drag both? If they want it on the edge, we can just track Y, but let's just track both so it doesn't jump.
        }}
        onClick={() => {
          // If we are just clicking (not dragging), open it
          if (!isDragging) setIsOpen(true);
        }}
      >
        <Search className="w-5 h-5 mb-2 no-drag" onClick={() => setIsOpen(true)} />
        <span 
          className="font-bold text-sm tracking-widest no-drag" 
          style={{ writingMode: 'vertical-rl', textOrientation: 'upright' }}
          onClick={() => setIsOpen(true)}
        >
          品號查詢
        </span>
      </div>
    );
  }

  return (
    <Card 
      ref={widgetRef}
      className="clay-dialog fixed z-50 w-80 flex flex-col max-h-[80vh] overflow-hidden p-0"
      style={{ left: pos.x, top: pos.y }}
    >
      <CardHeader 
        className="flex flex-row items-center justify-between p-3.5 bg-gradient-to-r from-indigo-100/90 to-sky-100/80 border-b border-indigo-200/60 cursor-move rounded-t-[28px]"
        onMouseDown={(e) => {
          if ((e.target as HTMLElement).closest('.no-drag')) return;
          setIsDragging(true);
          setRel({ x: e.pageX - pos.x, y: e.pageY - pos.y });
        }}
      >
        <div className="flex items-center gap-2 text-indigo-800">
          <Move className="w-4 h-4" />
          <CardTitle className="text-sm font-bold">品號查詢工具</CardTitle>
        </div>
        <Button variant="ghost" size="icon" className="h-6 w-6 no-drag" onClick={() => setIsOpen(false)}>
          <X className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="p-4 flex flex-col gap-4 overflow-y-auto no-drag">


        <div className="space-y-2 border-t pt-2">
          <label className="text-xs font-bold text-muted-foreground">匯入至不良品單 (選填)</label>
          <div className="grid grid-cols-2 gap-2">
            <div className="col-span-1 space-y-1">
              <Input 
                placeholder="不良品單號" 
                value={formId} 
                onChange={e => setFormId(e.target.value)} 
                className="h-8 text-sm"
              />
              {matchedDefects.length > 0 && (
                <div className="text-[10px] text-amber-600 font-bold px-1">系統已存在單號</div>
              )}
            </div>
            <div className="col-span-1 space-y-1">
              <Input 
                type="date"
                value={formDate} 
                onChange={e => setFormDate(e.target.value)} 
                className="h-8 text-sm disabled:bg-slate-100 disabled:text-slate-500 disabled:opacity-100"
                disabled={matchedDefects.length > 0}
                onClick={(e: any) => { if (matchedDefects.length === 0) e.target.showPicker?.(); }}
              />
            </div>
            <div className="col-span-1 space-y-1">
              {availableWorkOrders.length > 0 && !isManualWorkOrder ? (
                <Select value={workOrder} onValueChange={(val) => {
                  if (val === 'MANUAL') {
                    setIsManualWorkOrder(true);
                    setWorkOrder('');
                    setWorkOrderQuantity('');
                  } else {
                    setWorkOrder(val);
                    const match = availableWorkOrders.find(w => w.workOrder === val);
                    if (match) {
                      setWorkOrderQuantity(match.quantity);
                      if (match.materialName) setSearchName(match.materialName);
                    }
                  }
                }}>
                  <SelectTrigger className="w-full h-8 text-sm">
                    <SelectValue placeholder="選擇製令或新增..." />
                  </SelectTrigger>
                  <SelectContent>
                    {availableWorkOrders.map(w => (
                      <SelectItem key={w.workOrder} value={w.workOrder}>{w.workOrder}</SelectItem>
                    ))}
                    <SelectItem value="MANUAL" className="text-primary font-bold">+ 手動輸入新製令</SelectItem>
                  </SelectContent>
                </Select>
              ) : (
                <div className="relative">
                  <Input 
                    placeholder="製令編號" 
                    value={workOrder} 
                    onChange={e => setWorkOrder(e.target.value)} 
                    className="h-8 text-sm w-full pr-10"
                  />
                  {availableWorkOrders.length > 0 && (
                    <Button variant="ghost" size="sm" className="absolute right-0 top-0 h-full text-[10px] px-1 text-muted-foreground" onClick={() => setIsManualWorkOrder(false)}>
                      取消
                    </Button>
                  )}
                </div>
              )}
            </div>
            <div className="col-span-1 space-y-1">
              <Input 
                type="number"
                placeholder="製令數量"
                min="0"
                value={workOrderQuantity} 
                onChange={e => setWorkOrderQuantity(e.target.value ? Number(e.target.value) : '')} 
                className="h-8 text-sm"
              />
            </div>
            <div className="col-span-2 space-y-1">
              <Input 
                type="number"
                placeholder="不良品數量"
                min="0"
                value={quantity} 
                onChange={e => {
                  setQuantity(e.target.value ? Number(e.target.value) : '');
                  if (importStatus === '請輸入不良品數量！') setImportStatus(null);
                }} 
                className={`h-8 text-sm ${importStatus === '請輸入不良品數量！' ? 'border-red-500 bg-red-50' : ''}`}
              />
              {importStatus === '請輸入不良品數量！' && (
                <div className="text-[10px] text-red-600 font-bold px-1">請輸入不良品數量！</div>
              )}
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-2">
            <div className="col-span-2 space-y-1 relative">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-bold text-muted-foreground">不良情況</label>
                <Button variant="ghost" size="sm" className="h-4 px-1 text-[10px]" onClick={() => setShowPhrases(!showPhrases)}>
                  <ListPlus className="w-3 h-3 mr-1" /> 常用內容
                </Button>
              </div>
              <Input 
                value={condition} 
                onChange={e => setCondition(e.target.value)} 
                className="h-8 text-sm"
              />
              {showPhrases && (
                <div className="absolute right-0 top-10 z-10 w-64 bg-white border rounded-md shadow-lg p-2 max-h-48 overflow-y-auto">
                  <div className="flex gap-2 mb-2">
                    <Input value={newPhrase} onChange={e => setNewPhrase(e.target.value)} placeholder="新增常用內容..." className="h-7 text-xs" />
                    <Button size="sm" onClick={addPhrase} className="h-7 px-2 shrink-0">新增</Button>
                  </div>
                  <div className="space-y-1">
                    {phrases.map((p, i) => (
                      <div key={i} className="flex justify-between items-center bg-slate-50 p-1 rounded group">
                        {editingPhraseIndex === i ? (
                          <Input 
                            value={editPhraseText} 
                            onChange={e => setEditPhraseText(e.target.value)} 
                            onKeyDown={e => { if (e.key === 'Enter') handleSaveEditPhrase(); }} 
                            autoFocus
                            className="h-7 text-xs flex-1"
                          />
                        ) : (
                          <span className="text-xs cursor-pointer flex-1" onClick={() => {
                            setCondition(condition ? condition + '，' + p : p);
                            setShowPhrases(false);
                          }}>{i + 1}. {p}</span>
                        )}
                        <div className="flex gap-0.5 ml-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {editingPhraseIndex === i ? (
                            <>
                              <Button variant="ghost" size="icon" className="h-5 w-5 text-green-600" onClick={handleSaveEditPhrase}>
                                <Check className="w-3 h-3" />
                              </Button>
                              <Button variant="ghost" size="icon" className="h-5 w-5 text-muted-foreground" onClick={() => setEditingPhraseIndex(null)}>
                                <X className="w-3 h-3" />
                              </Button>
                            </>
                          ) : (
                            <>
                              <Button variant="ghost" size="icon" className="h-5 w-5 text-blue-600" onClick={(e) => { e.stopPropagation(); setEditPhraseText(p); setEditingPhraseIndex(i); }}>
                                <Pencil className="w-3 h-3" />
                              </Button>
                              <Button variant="ghost" size="icon" className="h-5 w-5 text-red-600" onClick={(e) => { e.stopPropagation(); handleDeletePhrase(i); }}>
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            {matchedDefects.length > 0 && (
              <div className="text-[10px] text-blue-600 font-bold bg-blue-50 p-1 rounded col-span-2">
                系統已存在單號 {formId} ({matchedDefects.length} 筆項目)
              </div>
            )}
          </div>
          
          {importStatus && importStatus !== '請輸入不良品數量！' && (
            <div className={`text-xs font-bold p-1 rounded text-center ${importStatus.includes('失敗') || importStatus.includes('請輸入') ? 'text-red-600 bg-red-50' : 'text-green-600 bg-green-50'}`}>
              {importStatus}
            </div>
          )}
        </div>

        <div className="space-y-2 border-t pt-2">
          <label className="text-xs font-bold text-muted-foreground">物料品名 (忽略大小寫)</label>
          <Input 
            value={searchName} 
            onChange={e => setSearchName(e.target.value)} 
            placeholder="輸入物料品名搜尋..."
            className="h-8 text-sm"
          />
        </div>

        <div className="border rounded-md min-h-[150px] max-h-[300px] overflow-y-auto bg-slate-50 p-2 space-y-2">
          {results.length > 0 && (
            <div className="text-[10px] text-muted-foreground text-right">總共 {results.length} 筆資料</div>
          )}
          {results.length === 0 ? (
            <div className="text-xs text-center text-muted-foreground mt-4">無符合的物料</div>
          ) : (
            results.map((mat, index) => {
              const existingCount = matchedDefects.filter(d => d.materialId === mat.name && (d.headType || '') === (mat.headType || '')).length;
              const isExisting = existingCount > 0;
              return (
                <div key={mat.id} className={`border rounded p-2 text-xs shadow-sm space-y-2 relative ${isExisting ? 'bg-amber-50 border-amber-300' : 'bg-white'}`}>
                  <div className={`absolute top-2 left-2 text-[10px] font-mono ${isExisting ? 'text-amber-500' : 'text-slate-400'}`}>{index + 1}.</div>
                  <div className="flex justify-between items-start pl-4">
                    <div>
                      <div className={`font-bold ${isExisting ? 'text-amber-800' : 'text-indigo-700'}`}>
                        {mat.partName} 
                        {mat.headType && (
                          <span className={`ml-2 text-[10px] px-1 py-0.5 rounded font-normal border ${mat.headType === 'A型' ? 'bg-purple-100 text-purple-700 border-purple-200' : mat.headType === 'B型' ? 'bg-pink-100 text-pink-700 border-pink-200' : 'bg-slate-100 text-slate-700 border-slate-200'}`}>
                            {mat.headType}
                          </span>
                        )}
                        {isExisting && (
                          <span className="ml-2 text-[10px] px-2 py-0.5 rounded-full font-bold bg-amber-200 text-amber-800 border border-amber-300">
                            已存在此單 ({existingCount}筆)
                          </span>
                        )}
                      </div>
                      <div className="text-muted-foreground flex items-center gap-1">
                        品號: <span className="font-mono text-slate-800">{mat.name}</span>
                      </div>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className={`h-6 px-2 shrink-0 ${isExisting ? 'hover:bg-amber-200 text-amber-700' : ''}`} 
                      onClick={() => handleCopy(mat.name)}
                    >
                      {copiedId === mat.name ? <Check className={`w-3 h-3 ${isExisting ? 'text-amber-600' : 'text-green-500'}`} /> : <Copy className="w-3 h-3" />}
                    </Button>
                  </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full h-6 text-[10px]"
                  onClick={() => handleImport(mat)}
                >
                  匯入此品號與品名
                </Button>
              </div>
            );
          })
          )}
        </div>
      </CardContent>
    </Card>
  );
}
