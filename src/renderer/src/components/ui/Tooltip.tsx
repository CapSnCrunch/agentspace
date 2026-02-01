import { useState, ReactNode } from 'react'

interface TooltipProps {
  children: ReactNode
  text: string
  position?: 'bottom' | 'right' | 'top' | 'left'
  hotkey?: string
}

const positionClasses = {
  bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
  top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
  right: 'left-full top-1/2 -translate-y-1/2 ml-2',
  left: 'right-full top-1/2 -translate-y-1/2 mr-2'
}

const arrowClasses = {
  bottom: '-top-1 left-1/2 -translate-x-1/2 rotate-45',
  top: '-bottom-1 left-1/2 -translate-x-1/2 rotate-45',
  right: '-left-1 top-1/2 -translate-y-1/2 rotate-45',
  left: '-right-1 top-1/2 -translate-y-1/2 rotate-45'
}

function Tooltip({ children, text, position = 'bottom', hotkey }: TooltipProps): React.ReactElement {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div
      className="relative inline-flex"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      {children}
      <div
        className={`absolute z-50 px-3 py-1.5 text-xs rounded-md bg-black text-white whitespace-nowrap pointer-events-none transition-opacity duration-150 ${
          positionClasses[position]
        } ${isOpen ? 'opacity-100' : 'opacity-0'}`}
      >
        <div className={`absolute size-2 bg-black ${arrowClasses[position]}`} />
        <div className="relative flex items-center gap-1.5">
          <span>{text}</span>
          {hotkey && (
            <kbd className="inline-flex h-5 select-none items-center rounded border border-gray-600 bg-gray-800 px-1.5 font-mono text-[10px] font-medium text-gray-300">
              {hotkey}
            </kbd>
          )}
        </div>
      </div>
    </div>
  )
}

export default Tooltip
