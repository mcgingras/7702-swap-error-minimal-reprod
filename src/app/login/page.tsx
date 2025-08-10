import { usePrivy } from "@privy-io/react-auth";

const LoginPage = () => {
  const { ready, authenticated, login } = usePrivy();

  return (
    <div>
      <button onClick={() => login()}>Login</button>
    </div>
  );
};

export default LoginPage;
