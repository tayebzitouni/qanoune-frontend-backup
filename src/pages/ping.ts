import { GetServerSideProps } from "next";

// health check URL
const Ping = () => {
    // DO nothing
}

// This gets called on every request
export const getServerSideProps: GetServerSideProps = async ({ res}) => {
    res.end('pong')
  return { props: { } }
}

export default Ping;
