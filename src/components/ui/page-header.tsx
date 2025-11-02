import { Container } from "@/components/layout/container"
import { Separator } from "@/components/ui/separator"

interface PageHeaderProps {
  title: string
  description?: string
  action?: React.ReactNode
}

export function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <>
      <Container>
        <div className="flex items-center justify-between py-8">
          <div>
            <h1 className="text-3xl font-bold">{title}</h1>
            {description && (
              <p className="mt-2 text-muted-foreground">{description}</p>
            )}
          </div>
          {action && <div>{action}</div>}
        </div>
      </Container>
      <Separator />
    </>
  )
}
