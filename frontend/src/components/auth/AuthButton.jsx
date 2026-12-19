import Button from '../common/Button.jsx'
import LoadingSpinner from '../common/LoadingSpinner.jsx'

function AuthButton({ children, isLoading = false, ...props }) {
  return (
    <Button className="w-full" type="submit" {...props} disabled={isLoading || props.disabled}>
      {isLoading ? <LoadingSpinner label="Please wait" /> : children}
    </Button>
  )
}

export default AuthButton
