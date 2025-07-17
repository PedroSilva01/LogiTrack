import { type ReactNode } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Target } from 'lucide-react';
const GoalsTracker = ({ goals }) => {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5 text-primary" />
                    Metas & OKRs
                </CardTitle>
                <CardDescription>Acompanhe o progresso das metas mensais.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                {goals.map(goal => {
                    const progress = (goal.current / goal.target) * 100;
                    return (
                        <div key={goal.name}>
                            <h4 className="text-sm font-medium mb-1">{goal.name}</h4>
                            <Progress value={progress} className="h-3" />
                            <div className="flex justify-between text-xs text-muted-foreground mt-1">
                                <span>{goal.current}{goal.unit}</span>
                                <span>{goal.target}{goal.unit}</span>
                            </div>
                        </div>
                    );
                })}
            </CardContent>
        </Card>
    );
};

export default GoalsTracker;