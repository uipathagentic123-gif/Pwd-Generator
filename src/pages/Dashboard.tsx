import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useAuth } from '@/lib/AuthContext';
import { logOut, db } from '@/lib/firebase';
import { collection, addDoc, query, where, orderBy, onSnapshot, serverTimestamp, deleteDoc, doc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Shield, Copy, RefreshCw, Save, Trash2, LogOut, Key } from 'lucide-react';
import { toast } from 'sonner';

export default function Dashboard() {
  const { user } = useAuth();
  const [password, setPassword] = useState('');
  const [length, setLength] = useState(16);
  const [options, setOptions] = useState({
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
  });
  const [title, setTitle] = useState('');
  const [savedPasswords, setSavedPasswords] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    generatePassword();
  }, [length, options]);

  useEffect(() => {
    if (!user) return;
    
    const q = query(
      collection(db, 'passwords'),
      where('uid', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const passwords = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setSavedPasswords(passwords);
    }, (error) => {
      console.error("Error fetching passwords:", error);
      toast.error('Failed to load saved passwords');
    });

    return () => unsubscribe();
  }, [user]);

  const generatePassword = () => {
    const chars = {
      uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
      lowercase: 'abcdefghijklmnopqrstuvwxyz',
      numbers: '0123456789',
      symbols: '!@#$%^&*()_+~`|}{[]:;?><,./-=',
    };

    let charset = '';
    if (options.uppercase) charset += chars.uppercase;
    if (options.lowercase) charset += chars.lowercase;
    if (options.numbers) charset += chars.numbers;
    if (options.symbols) charset += chars.symbols;

    if (charset === '' || length <= 0) {
      setPassword('');
      return;
    }

    let newPassword = '';
    for (let i = 0; i < length; i++) {
      newPassword += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    setPassword(newPassword);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  const calculateStrength = () => {
    let score = 0;
    if (length > 8) score += 1;
    if (length > 12) score += 1;
    if (length >= 16) score += 1;
    if (options.uppercase) score += 1;
    if (options.numbers) score += 1;
    if (options.symbols) score += 1;
    return Math.min(score, 4);
  };

  const strength = calculateStrength();
  const strengthColors = ['bg-destructive', 'bg-orange-500', 'bg-yellow-500', 'bg-primary', 'bg-primary'];

  const handleSave = async () => {
    if (!user || !password) return;
    setSaving(true);
    try {
      await addDoc(collection(db, 'passwords'), {
        uid: user.uid,
        title: title || 'Untitled Password',
        password,
        length: length,
        options,
        createdAt: serverTimestamp()
      });
      toast.success('Password saved successfully');
      setTitle('');
    } catch (error) {
      console.error("Error saving password:", error);
      toast.error('Failed to save password');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'passwords', id));
      toast.success('Password deleted');
    } catch (error) {
      console.error("Error deleting password:", error);
      toast.error('Failed to delete password');
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="p-4 border-b border-border/50 flex justify-between items-center sticky top-0 bg-background/80 backdrop-blur-md z-10">
        <div className="flex items-center gap-2 text-primary font-bold text-xl">
          <Shield className="w-6 h-6" />
          <span>PassGen</span>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-10 w-10 rounded-full">
              <Avatar className="h-10 w-10 border border-border">
                <AvatarImage src={user?.photoURL || ''} alt={user?.displayName || ''} />
                <AvatarFallback>{user?.displayName?.charAt(0) || 'U'}</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end" forceMount>
            <div className="flex items-center justify-start gap-2 p-2">
              <div className="flex flex-col space-y-1 leading-none">
                {user?.displayName && <p className="font-medium">{user.displayName}</p>}
                {user?.email && <p className="w-[200px] truncate text-sm text-muted-foreground">{user.email}</p>}
              </div>
            </div>
            <Separator />
            <DropdownMenuItem onClick={logOut} className="text-destructive cursor-pointer mt-2">
              <LogOut className="mr-2 h-4 w-4" />
              <span>Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>

      <main className="max-w-5xl mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <Card className="border-border shadow-xl bg-card">
              <CardHeader>
                <CardTitle>Generate Password</CardTitle>
                <CardDescription>Create a strong, secure password instantly.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-8">
                {/* Password Display */}
                <div className="relative">
                  <div className="flex items-center justify-between p-4 bg-background border border-border rounded-xl">
                    <span className="text-2xl md:text-3xl font-mono tracking-wider break-all text-primary/90">
                      {password || 'Select options'}
                    </span>
                    <div className="flex gap-2 ml-4 shrink-0">
                      <Button variant="outline" size="icon" onClick={generatePassword}>
                        <RefreshCw className="w-4 h-4" />
                      </Button>
                      <Button variant="default" size="icon" onClick={() => copyToClipboard(password)} disabled={!password}>
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  
                  {/* Strength Meter */}
                  <div className="mt-4 flex gap-2 h-2">
                    {[1, 2, 3, 4].map((level) => (
                      <div 
                        key={level} 
                        className={`flex-1 rounded-full transition-colors duration-300 ${
                          strength >= level ? strengthColors[strength] : 'bg-secondary'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2 text-right">
                    {['Very Weak', 'Weak', 'Fair', 'Strong', 'Very Strong'][strength]}
                  </p>
                </div>

                <Separator />

                {/* Controls */}
                <div className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <Label className="text-base">Password Length</Label>
                      <Input
                        type="number"
                        value={length || ''}
                        onChange={(e) => {
                          const val = parseInt(e.target.value, 10);
                          if (!isNaN(val)) {
                            setLength(Math.max(1, Math.min(128, val)));
                          } else if (e.target.value === '') {
                            setLength(0);
                          }
                        }}
                        className="w-20 text-center font-mono text-primary"
                      />
                    </div>
                    <Slider
                      value={[length]}
                      onValueChange={(val) => setLength(val[0])}
                      max={64}
                      min={4}
                      step={1}
                      className="py-4"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="uppercase" className="cursor-pointer">Uppercase (A-Z)</Label>
                      <Switch 
                        id="uppercase" 
                        checked={options.uppercase} 
                        onCheckedChange={(c) => setOptions({...options, uppercase: c})} 
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="lowercase" className="cursor-pointer">Lowercase (a-z)</Label>
                      <Switch 
                        id="lowercase" 
                        checked={options.lowercase} 
                        onCheckedChange={(c) => setOptions({...options, lowercase: c})} 
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="numbers" className="cursor-pointer">Numbers (0-9)</Label>
                      <Switch 
                        id="numbers" 
                        checked={options.numbers} 
                        onCheckedChange={(c) => setOptions({...options, numbers: c})} 
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="symbols" className="cursor-pointer">Symbols (!@#$)</Label>
                      <Switch 
                        id="symbols" 
                        checked={options.symbols} 
                        onCheckedChange={(c) => setOptions({...options, symbols: c})} 
                      />
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Save Section */}
                <div className="flex gap-4 items-end">
                  <div className="flex-1 space-y-2">
                    <Label htmlFor="title">Save Password As</Label>
                    <Input 
                      id="title" 
                      placeholder="e.g. Google Account" 
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                    />
                  </div>
                  <Button onClick={handleSave} disabled={!password || saving} className="gap-2">
                    <Save className="w-4 h-4" />
                    Save
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Saved Passwords Sidebar */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="lg:col-span-1"
        >
          <Card className="border-border shadow-xl bg-card h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Key className="w-5 h-5 text-primary" />
                Saved Passwords
              </CardTitle>
              <CardDescription>Your securely generated passwords.</CardDescription>
            </CardHeader>
            <CardContent>
              {savedPasswords.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No saved passwords yet.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {savedPasswords.map((item) => (
                    <div key={item.id} className="p-3 rounded-lg border border-border bg-background flex items-center justify-between group">
                      <div className="overflow-hidden pr-4">
                        <p className="font-medium truncate">{item.title}</p>
                        <p className="text-xs text-muted-foreground font-mono truncate">
                          {item.password.replace(/./g, '•')}
                        </p>
                      </div>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => copyToClipboard(item.password)}>
                          <Copy className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => handleDelete(item.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </div>
  );
}
