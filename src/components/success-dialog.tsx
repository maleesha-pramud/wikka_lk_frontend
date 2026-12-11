import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

interface SuccessDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title?: string
  description?: string
  buttonText?: string
  buttonAction?: () => void | undefined
}

export function SuccessDialog({ 
  open, 
  onOpenChange, 
  title = "Success!", 
  description = "You have successfully logged in.", 
  buttonText = "Continue",
  buttonAction
}: SuccessDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm overflow-hidden rounded-2xl bg-white p-8 text-center shadow-2xl transition-all dark:bg-surface-dark ring-1 ring-primary/10 border-0 [&>button]:hidden">
        <DialogHeader className="hidden">
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        
        <div className="mb-6 flex justify-center">
          <div className="flex h-20 w-20 items-center justify-center">
            <svg className="ft-green-tick" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="80" height="80">
              <style>{`
                @keyframes grow {
                  60% { transform: scale(.8); stroke-width: 4px; fill-opacity: 0; }
                  100% { transform: scale(.9); stroke-width: 8px; fill-opacity: 1; fill: #13C1AC; }
                }
                @keyframes draw {
                  0% { stroke-opacity: 1; stroke-dashoffset: 30px; }
                  100% { stroke-opacity: 1; stroke-dashoffset: 0; }
                }
                .circle {
                  fill: #13C1AC;
                  fill-opacity: 0;
                  stroke: #13C1AC;
                  stroke-width: 16px;
                  transform-origin: center;
                  transform: scale(0);
                  animation: grow 1s cubic-bezier(.25, .25, .25, 1.25) forwards;
                }
                .tick {
                  fill: none;
                  stroke: #FFF;
                  stroke-width: 6;
                  stroke-linecap: round;
                  stroke-linejoin: round;
                  stroke-miterlimit: 10;
                  stroke-opacity: 0;
                  stroke-dasharray: 30px;
                  stroke-dashoffset: 30px;
                  animation: draw .5s cubic-bezier(.25, .25, .25, 1) forwards;
                  animation-delay: .6s;
                }
              `}</style>
              <circle className="circle" cx="24" cy="24" r="22" />
              <path className="tick" d="M14 27l5.917 4.917L34 17" />
            </svg>
          </div>
        </div>
        
        <h3 className="mb-2 text-2xl font-extrabold text-primary dark:text-primary">
          {title}
        </h3>
        
        <p className="mb-8 text-lg text-text-secondary dark:text-gray-400">
          {description}
        </p>
        
        <Button
          onClick={() => buttonAction ? buttonAction() : onOpenChange(false)}
          className="w-full h-14 rounded-xl bg-primary py-4 text-lg font-bold text-white shadow-lg shadow-primary/20 transition-all hover:bg-primary-hover hover:shadow-primary/30 active:scale-[0.98]"
        >
          {buttonText}
        </Button>
      </DialogContent>
    </Dialog>
  )
}
